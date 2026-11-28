import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Pencil,
  ShoppingCart,
  TrashBin,
  Xmark,
} from '@gravity-ui/icons';
import { useAlerts } from './AlertsProvider';
import {
  PRODUCTS_API_URL,
  getAuthHeaders,
  resolveImageUrl,
} from '../config/api';
import { useAuth } from '../auth/AuthContext';

const currencyFormatter = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  maximumFractionDigits: 0,
});

function ProductDetail({ onAddToCart, onProductDeleted }) {
  const { isAdmin, token } = useAuth();
  const { showAlert } = useAlerts();
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function fetchProduct() {
      setLoading(true);
      setError(null);
      setNotFound(false);
      setProduct(null);

      try {
        const response = await fetch(`${PRODUCTS_API_URL}/${id}`, {
          signal: controller.signal,
        });
        const data = await response.json().catch(() => null);

        if (response.status === 404) {
          setNotFound(true);
          return;
        }

        if (!response.ok) {
          throw new Error(
            data?.mensaje || `Error al cargar el producto: ${response.status}`
          );
        }

        if (controller.signal.aborted) {
          return;
        }

        setProduct(data);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(
            err instanceof TypeError
              ? 'No pudimos conectar con el servidor. Intentá nuevamente.'
              : err instanceof Error
                ? err.message
                : 'No pudimos cargar el producto. Intentá nuevamente.'
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchProduct();

    return () => {
      controller.abort();
    };
  }, [id]);

  async function handleDelete() {
    if (!product) {
      return;
    }

    setDeleteError('');
    setIsDeleting(true);

    try {
      const response = await fetch(`${PRODUCTS_API_URL}/${product._id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(token),
      });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.mensaje || `Error al eliminar el producto: ${response.status}`
        );
      }

      onProductDeleted?.(product._id);
      showAlert({
        severity: 'success',
        title: 'Producto eliminado',
        message: `“${product.nombre}” se quitó del catálogo.`,
      });
      navigate('/productos');
    } catch (deleteFailure) {
      const message =
        deleteFailure instanceof TypeError
          ? 'No pudimos conectar con el servidor. Intentá nuevamente.'
          : deleteFailure instanceof Error
            ? deleteFailure.message
            : 'No pudimos eliminar el producto. Intentá nuevamente.';
      setDeleteError(message);
      showAlert({
        severity: 'error',
        title: 'No se pudo eliminar el producto',
        message,
      });
      setIsDeleting(false);
    }
  }

  if (loading) {
    return (
      <section className="producto-detalle-container">
        <p className="producto-loading" role="status">
          Cargando producto…
        </p>
        <Link to="/productos" className="product-link button-with-icon">
          <ArrowLeft aria-hidden="true" />
          Volver al catálogo
        </Link>
      </section>
    );
  }

  if (error) {
    return (
      <section className="producto-detalle-container">
        <p className="producto-loading" role="alert">
          No pudimos cargar el producto: {error}
        </p>
        <Link to="/productos" className="product-link button-with-icon">
          <ArrowLeft aria-hidden="true" />
          Volver al catálogo
        </Link>
      </section>
    );
  }

  if (notFound || !product) {
    return (
      <section className="producto-detalle-container">
        <p className="producto-loading" role="status">
          Producto no encontrado.
        </p>
        <Link to="/productos" className="product-link button-with-icon">
          <ArrowLeft aria-hidden="true" />
          Volver al catálogo
        </Link>
      </section>
    );
  }

  return (
    <section className="producto-detalle-container">
      <div className="producto-detalle-grid">
        {product.imagenUrl ? (
          <div className="product-image-link producto-detalle-imagen-link">
            <img
              className="producto-detalle-imagen"
              src={resolveImageUrl(product.imagenUrl)}
              alt={product.nombre}
            />
          </div>
        ) : (
          <div
            className="product-image-link producto-detalle-sin-imagen"
            role="img"
            aria-label="Imagen no disponible"
          >
            Imagen no disponible
          </div>
        )}
        <div className="producto-detalle-info">
          <Link to="/productos" className="product-link button-with-icon">
            <ArrowLeft aria-hidden="true" />
            Volver al catálogo
          </Link>
          <h1>{product.nombre}</h1>
          <p className="producto-detalle-precio">
            {currencyFormatter.format(product.precio)}
          </p>
          <p>{product.descripcion || 'Sin descripción disponible.'}</p>
          <p className="producto-detalle-stock">
            <strong>Stock:</strong> {product.stock ?? 0}
          </p>
          {product.medidas && (
            <p>
              <strong>Medidas:</strong> {product.medidas}
            </p>
          )}
          {product.detallesFabricacion && (
            <>
              <h2>Detalles de fabricación</h2>
              <p>{product.detallesFabricacion}</p>
            </>
          )}
          <div className="producto-detalle-acciones">
            <button
              className="btn-primary anadir-al-carrito"
              type="button"
              onClick={() => onAddToCart?.(product)}
            >
              <ShoppingCart aria-hidden="true" />
              Añadir al carrito
            </button>
            {isAdmin && (
              <>
                <Link
                  className="btn-secondary editar-producto"
                  to={`/admin/editar-producto/${product._id}`}
                >
                  <Pencil aria-hidden="true" />
                  Editar producto
                </Link>
                <button
                  className="btn-secondary eliminar-producto"
                  type="button"
                  disabled={isDeleting || isConfirmingDelete}
                  onClick={() => {
                    setDeleteError('');
                    setIsConfirmingDelete(true);
                  }}
                >
                  <TrashBin aria-hidden="true" />
                  Eliminar producto
                </button>
              </>
            )}
          </div>
          {isAdmin && isConfirmingDelete && (
            <div
              className="confirm-delete"
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="delete-confirm-title"
            >
              <p id="delete-confirm-title">
                ¿Seguro que querés eliminar “{product.nombre}”? Esta acción no
                se puede deshacer.
              </p>
              <div className="confirm-delete-actions">
                <button
                  className="btn-secondary button-with-icon"
                  type="button"
                  disabled={isDeleting}
                  onClick={() => setIsConfirmingDelete(false)}
                >
                  <Xmark aria-hidden="true" />
                  Cancelar
                </button>
                <button
                  className="btn-primary button-with-icon"
                  type="button"
                  disabled={isDeleting}
                  onClick={handleDelete}
                >
                  <TrashBin aria-hidden="true" />
                  {isDeleting ? 'Eliminando…' : 'Sí, eliminar'}
                </button>
              </div>
            </div>
          )}
          {deleteError && (
            <p className="error" role="alert">
              {deleteError}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

export default ProductDetail;
