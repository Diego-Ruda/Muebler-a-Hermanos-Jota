import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  FileArrowDown,
  Minus,
  Plus,
  TrashBin,
  Xmark,
} from '@gravity-ui/icons';
import { useAlerts } from './AlertsProvider';
import { useAuth } from '../auth/AuthContext';
import { resolveImageUrl } from '../config/api';

const PRINT_ICON_MARKUP =
  '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M10.75 2.5h-5.5a.75.75 0 0 0-.75.75V4h7v-.75a.75.75 0 0 0-.75-.75M13 4v-.75A2.25 2.25 0 0 0 10.75 1h-5.5A2.25 2.25 0 0 0 3 3.25V4a3 3 0 0 0-3 3v2a3 3 0 0 0 3 3h1v1a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-1h1a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3m-9 6v.5H3A1.5 1.5 0 0 1 1.5 9V7A1.5 1.5 0 0 1 3 5.5h10A1.5 1.5 0 0 1 14.5 7v2a1.5 1.5 0 0 1-1.5 1.5h-1V10a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2m6-.5H6a.5.5 0 0 0-.5.5v3a.5.5 0 0 0 .5.5h4a.5.5 0 0 0 .5-.5v-3a.5.5 0 0 0-.5-.5m2.5-1a1 1 0 1 0 0-2 1 1 0 0 0 0 2" clip-rule="evenodd"/></svg>';

const currencyFormatter = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  maximumFractionDigits: 0,
});

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };

    return entities[character];
  });
}

function buildInvoiceHtml(invoice) {
  const rows = invoice.items
    .map(
      (item) => `
        <tr>
          <td>${escapeHtml(item.nombre)}</td>
          <td>${item.cantidad}</td>
          <td>${currencyFormatter.format(item.precio)}</td>
          <td>${currencyFormatter.format(item.subtotal)}</td>
        </tr>`
    )
    .join('');

  return `<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Comprobante ${escapeHtml(invoice.numero)}</title>
    <style>
      body { max-width: 760px; margin: 3rem auto; padding: 0 1.5rem; color: #25221e; font: 16px/1.5 system-ui, sans-serif; }
      header { display: flex; justify-content: space-between; gap: 2rem; border-bottom: 2px solid #593d2e; padding-bottom: 1rem; }
      h1 { color: #593d2e; }
      .notice { margin: 2rem 0; padding: 1rem; background: #f7eedf; }
      table { width: 100%; border-collapse: collapse; text-align: left; }
      th, td { padding: .75rem .5rem; border-bottom: 1px solid #ddd; }
      th:not(:first-child), td:not(:first-child) { text-align: right; }
      .total { margin-top: 1.5rem; text-align: right; font-size: 1.3rem; font-weight: 700; }
      .print-button { display: inline-flex; align-items: center; gap: .5rem; padding: .6rem 1rem; border: 0; border-radius: 999px; background: #593d2e; color: #fff; font: inherit; cursor: pointer; }
      .print-button svg { width: 1rem; height: 1rem; }
      @media print { body { margin: 1rem auto; } }
      @media print { .print-button { display: none; } }
    </style>
  </head>
  <body>
    <button class="print-button" type="button" onclick="window.print()">${PRINT_ICON_MARKUP}<span>Imprimir o guardar como PDF</span></button>
    <header>
      <div><h1>Hermanos Jota</h1><p>Comprobante de compra</p></div>
      <div><strong>${escapeHtml(invoice.numero)}</strong><br>${escapeHtml(invoice.fecha)}</div>
    </header>
    <p class="notice">Comprobante no fiscal. Esta compra es una simulación y no se realizó ningún pago.</p>
    <table>
      <thead><tr><th>Producto</th><th>Cant.</th><th>Precio unitario</th><th>Subtotal</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <p class="total">Total: ${currencyFormatter.format(invoice.total)}</p>
  </body>
</html>`;
}

function CartPanel({
  isOpen,
  items,
  onClose,
  onChangeQuantity,
  onRemove,
  onCheckout,
}) {
  const { showAlert } = useAlerts();
  const { isAuthenticated } = useAuth();
  const [invoice, setInvoice] = useState(null);
  const cartTotal = items.reduce(
    (total, item) => total + item.producto.precio * item.cantidad,
    0
  );

  function closePanel() {
    setInvoice(null);
    onClose();
  }

  function finishCheckout() {
    if (!isAuthenticated) {
      showAlert({
        severity: 'warning',
        title: 'Iniciá sesión para continuar',
        message: (
          <>
            Necesitás iniciar sesión para finalizar la compra.{' '}
            <Link to="/login" onClick={closePanel}>
              Ir a iniciar sesión
            </Link>
          </>
        ),
        persistent: true,
      });
      return;
    }

    const orderDate = new Date();
    const completedInvoice = {
      numero: `HJ-${orderDate.getTime()}`,
      fecha: orderDate.toLocaleString('es-AR', {
        dateStyle: 'long',
        timeStyle: 'short',
      }),
      items: items.map(({ producto, cantidad }) => ({
        nombre: producto.nombre,
        precio: producto.precio,
        cantidad,
        subtotal: producto.precio * cantidad,
      })),
      total: cartTotal,
    };

    setInvoice(completedInvoice);
    onCheckout();
    showAlert({
      severity: 'success',
      title: 'Compra finalizada',
      message: `Pedido ${completedInvoice.numero} generado. Esta es una simulación, no se realizó ningún pago.`,
    });
  }

  function downloadInvoice() {
    const file = new Blob([buildInvoiceHtml(invoice)], {
      type: 'text/html;charset=utf-8',
    });
    const downloadUrl = URL.createObjectURL(file);
    const link = document.createElement('a');

    link.href = downloadUrl;
    link.download = `comprobante-${invoice.numero}.html`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
    showAlert({
      severity: 'success',
      title: 'Comprobante descargado',
      message: `Guardamos ${link.download} en tus descargas.`,
    });
  }

  function handleRemove(product) {
    onRemove(product._id);
    showAlert({
      severity: 'warning',
      title: 'Producto quitado',
      message: `“${product.nombre}” se eliminó del carrito.`,
    });
  }

  return (
    <div
      className={`cart-overlay${isOpen ? ' is-active' : ''}`}
      onClick={closePanel}
    >
      <aside
        className="cart-drawer"
        aria-hidden={!isOpen}
        aria-label={invoice ? 'Comprobante de compra' : 'Carrito de compras'}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="cart-header">
          <h2>{invoice ? 'Comprobante' : 'Carrito'}</h2>
          <button
            className="icon-btn"
            type="button"
            aria-label="Cerrar carrito"
            onClick={closePanel}
          >
            <Xmark aria-hidden="true" />
          </button>
        </div>

        {invoice ? (
          <>
            <div className="cart-body">
              <div className="invoice-summary">
                <p className="invoice-notice">
                  Comprobante no fiscal: esta compra es una simulación y no se
                  realizó ningún pago.
                </p>
                <p>
                  <strong>Número de pedido:</strong> {invoice.numero}
                </p>
                <p>
                  <strong>Fecha:</strong> {invoice.fecha}
                </p>
                <p className="invoice-download-help">
                  El archivo descargado se puede imprimir o guardar como PDF
                  desde el navegador.
                </p>
                <ul className="cart-list invoice-list">
                  {invoice.items.map((item, index) => (
                    <li
                      className="invoice-item"
                      key={`${item.nombre}-${index}`}
                    >
                      <span>
                        {item.nombre} × {item.cantidad}
                      </span>
                      <strong>{currencyFormatter.format(item.subtotal)}</strong>
                    </li>
                  ))}
                </ul>
                <div className="cart-total-wrapper">
                  <span>Total</span>
                  <strong>{currencyFormatter.format(invoice.total)}</strong>
                </div>
              </div>
            </div>
            <div className="cart-footer cart-footer-actions">
              <button
                className="btn-primary btn-block button-with-icon"
                type="button"
                onClick={downloadInvoice}
              >
                <FileArrowDown aria-hidden="true" />
                Descargar comprobante
              </button>
              <button
                className="btn-secondary btn-block button-with-icon"
                type="button"
                onClick={closePanel}
              >
                <ArrowLeft aria-hidden="true" />
                Seguir comprando
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="cart-body">
              {items.length === 0 ? (
                <p className="cart-empty">Tu carrito está vacío</p>
              ) : (
                <ul className="cart-list">
                  {items.map((item) => {
                    const { producto, cantidad } = item;
                    const subtotal = producto.precio * cantidad;

                    return (
                      <li key={producto._id} className="cart-item">
                        <img
                          src={resolveImageUrl(producto.imagenUrl)}
                          alt={producto.nombre}
                          className="cart-item-image"
                        />
                        <div className="cart-item-details">
                          <h3 className="cart-item-name">{producto.nombre}</h3>
                          <p className="cart-item-price">
                            {currencyFormatter.format(producto.precio)}
                          </p>
                          <div className="cart-item-actions">
                            <div className="cart-qty">
                              <button
                                className="cart-qty-btn"
                                type="button"
                                aria-label={`Restar ${producto.nombre}`}
                                onClick={() => {
                                  onChangeQuantity(producto._id, -1);
                                  if (cantidad === 1) {
                                    showAlert({
                                      severity: 'warning',
                                      title: 'Producto quitado',
                                      message: `“${producto.nombre}” se eliminó del carrito.`,
                                    });
                                  }
                                }}
                              >
                                <Minus aria-hidden="true" />
                              </button>
                              <span className="cart-qty-value">{cantidad}</span>
                              <button
                                className="cart-qty-btn"
                                type="button"
                                aria-label={`Sumar ${producto.nombre}`}
                                onClick={() =>
                                  onChangeQuantity(producto._id, 1)
                                }
                              >
                                <Plus aria-hidden="true" />
                              </button>
                            </div>
                            <span className="cart-item-subtotal">
                              {currencyFormatter.format(subtotal)}
                            </span>
                          </div>
                          <button
                            className="cart-item-remove button-with-icon"
                            type="button"
                            onClick={() => handleRemove(producto)}
                          >
                            <TrashBin aria-hidden="true" />
                            Eliminar
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="cart-footer">
              <div className="cart-total-wrapper">
                <span>Total</span>
                <strong>{currencyFormatter.format(cartTotal)}</strong>
              </div>
              <button
                className="btn-primary btn-block button-with-icon"
                type="button"
                onClick={finishCheckout}
                disabled={items.length === 0}
              >
                <Check aria-hidden="true" />
                Finalizar compra
              </button>
              <button
                className="btn-secondary btn-block button-with-icon"
                type="button"
                onClick={closePanel}
              >
                <ArrowLeft aria-hidden="true" />
                Seguir comprando
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

export default CartPanel;
