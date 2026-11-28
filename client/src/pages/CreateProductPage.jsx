import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '@heroui/react';
import ProductForm from '../components/ProductForm';
import { useAlerts } from '../components/AlertsProvider';
import { PRODUCTS_API_URL, getAuthHeaders } from '../config/api';
import { useAuth } from '../auth/AuthContext';

function CreateProductPage({ onProductCreated }) {
  const { token } = useAuth();
  const { showAlert } = useAlerts();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(product) {
    setError('');
    setIsSubmitting(true);

    try {
      const response = await fetch(PRODUCTS_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(token),
        },
        body: JSON.stringify(product),
      });
      const createdProduct = await response.json();

      if (!response.ok) {
        throw new Error(
          createdProduct.mensaje || 'No se pudo crear el producto.'
        );
      }

      onProductCreated?.(createdProduct);
      showAlert({
        severity: 'success',
        title: 'Producto creado',
        message: `“${createdProduct.nombre}” ya está en el catálogo.`,
      });
      navigate('/productos');
    } catch (submitError) {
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
        <span className="section-tag">ADMINISTRACIÓN</span>
        <h1>CREAR PRODUCTO</h1>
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
              token={token}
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
