import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FilePlus, Gear } from '@gravity-ui/icons';
import { Card } from '@heroui/react';
import ProductForm from '../components/ProductForm';
import { useAlerts } from '../components/AlertsProvider';
import { useAuthFetch } from '../hooks/useAuthFetch';
import { PRODUCTS_API_URL } from '../config/api';

function CreateProductPage({ onProductCreated }) {
  const authFetch = useAuthFetch();
  const { showAlert } = useAlerts();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(product) {
    setError('');
    setIsSubmitting(true);

    try {
      const createdProduct = await authFetch(PRODUCTS_API_URL, {
        method: 'POST',
        body: JSON.stringify(product),
      });

      onProductCreated?.(createdProduct);
      showAlert({
        severity: 'success',
        title: 'Producto creado',
        message: `“${createdProduct.nombre}” ya está en el catálogo.`,
      });
      navigate('/productos');
    } catch (submitError) {
      if (submitError.authHandled) {
        return;
      }

      const message =
        submitError instanceof Error
          ? submitError.message
          : 'No se pudo crear el producto.';
      setError(message);
      showAlert({
        severity: 'error',
        title: 'No se pudo crear el producto',
        message,
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main>
      <section className="page-hero container">
        <span className="section-tag">
          <Gear aria-hidden="true" />
          ADMINISTRACIÓN
        </span>
        <h1 className="admin-title">
          <FilePlus
            className="section-heading-icon section-heading-icon--title"
            aria-hidden="true"
          />
          CREAR PRODUCTO
        </h1>
        <p className="section-description">
          Añadí una pieza nueva al catálogo.
        </p>
      </section>
      <section className="container">
        <Card className="product-form-card">
          <Card.Content className="product-form-card-content">
            <ProductForm
              mode="create"
              onSubmit={handleSubmit}
              isSubmitting={isSubmitting}
              error={error}
              submitLabel="Crear producto"
              submittingLabel="Guardando…"
            />
          </Card.Content>
        </Card>
      </section>
    </main>
  );
}

export default CreateProductPage;
