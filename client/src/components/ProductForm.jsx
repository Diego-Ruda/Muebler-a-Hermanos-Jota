import { useState } from 'react';
import { Box, Check, Pencil, Plus } from '@gravity-ui/icons';
import {
  Button,
  Checkbox,
  Input,
  Label,
  Separator,
  TextArea,
  TextField,
} from '@heroui/react';
import ProductImageUpload from './ProductImageUpload';
import { useAlerts } from './AlertsProvider';
import { useAuthFetch } from '../hooks/useAuthFetch';
import { PRODUCT_IMAGES_API_URL } from '../config/api';

const EMPTY_PRODUCT = {
  nombre: '',
  descripcion: '',
  sku: '',
  precio: '',
  stock: 0,
  destacado: false,
  imagenUrl: '',
  medidas: '',
  detallesFabricacion: '',
};

function getInitialValues(product) {
  return {
    nombre: product.nombre ?? '',
    descripcion: product.descripcion ?? '',
    sku: product.sku ?? '',
    precio: product.precio ?? '',
    stock: product.stock ?? 0,
    destacado: product.destacado ?? false,
    imagenUrl: product.imagenUrl ?? '',
    medidas: product.medidas ?? '',
    detallesFabricacion: product.detallesFabricacion ?? '',
  };
}

function validateProduct(product) {
  const missingFields = [];

  if (!product.nombre) {
    missingFields.push('nombre');
  }

  if (!Number.isFinite(product.precio)) {
    missingFields.push('precio');
  }

  if (missingFields.length > 0) {
    return `Completá los campos obligatorios: ${missingFields.join(' y ')}.`;
  }

  if (product.precio < 0) {
    return 'El precio debe ser un número mayor o igual a 0.';
  }

  if (!Number.isInteger(product.stock) || product.stock < 0) {
    return 'El stock debe ser un número entero mayor o igual a 0.';
  }

  return '';
}

function ProductForm({
  mode = 'create',
  initialProduct = EMPTY_PRODUCT,
  onSubmit,
  isSubmitting = false,
  error = '',
  successMessage = '',
  submitLabel = 'Crear producto',
  submittingLabel = 'Guardando…',
}) {
  const { showAlert } = useAlerts();
  const authFetch = useAuthFetch();
  const [values, setValues] = useState(() => getInitialValues(initialProduct));
  const [validationError, setValidationError] = useState('');
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [imageUploadError, setImageUploadError] = useState('');

  function handleChange(name, value) {
    setValues((currentValues) => ({ ...currentValues, [name]: value }));
  }

  async function handleImageUpload(file) {
    setIsUploadingImage(true);
    setImageUploadError('');

    try {
      const formData = new FormData();
      formData.append('imagen', file);

      const data = await authFetch(PRODUCT_IMAGES_API_URL, {
        method: 'POST',
        body: formData,
      });

      const uploadedUrl = data?.url ?? data?.imagenUrl ?? '';
      handleChange('imagenUrl', uploadedUrl);
      showAlert({
        severity: 'success',
        title: 'Imagen guardada',
        message: 'La imagen ya está disponible desde la base de datos.',
      });
    } catch (uploadError) {
      if (uploadError.authHandled) {
        return;
      }

      const message =
        uploadError instanceof TypeError
          ? 'No pudimos conectar con el servidor. Intentá nuevamente.'
          : uploadError instanceof Error
            ? uploadError.message
            : 'No se pudo subir la imagen al servidor.';
      setImageUploadError(message);
      showAlert({
        severity: 'error',
        title: 'No se pudo guardar la imagen',
        message,
      });
    } finally {
      setIsUploadingImage(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (isUploadingImage) {
      setValidationError('Esperá a que termine de subir la imagen.');
      showAlert({
        severity: 'warning',
        title: 'Imagen en proceso',
        message: 'Esperá a que termine de guardarse antes de continuar.',
      });
      return;
    }

    const product = {
      nombre: values.nombre.trim(),
      descripcion: values.descripcion.trim(),
      sku: values.sku.trim(),
      precio: values.precio === '' ? Number.NaN : Number(values.precio),
      stock: values.stock === '' ? 0 : Number(values.stock),
      destacado: values.destacado,
      imagenUrl: values.imagenUrl.trim(),
      medidas: values.medidas.trim(),
      detallesFabricacion: values.detallesFabricacion.trim(),
    };

    const nextValidationError = validateProduct(product);

    if (nextValidationError) {
      setValidationError(nextValidationError);
      showAlert({
        severity: 'warning',
        title: 'Revisá los datos del producto',
        message: nextValidationError,
      });
      return;
    }

    setValidationError('');
    onSubmit(product);
  }

  const feedbackMessage = validationError || imageUploadError || error;
  const isEditing = mode === 'edit';

  return (
    <form
      className="product-form"
      onSubmit={handleSubmit}
      aria-busy={isSubmitting}
    >
      <header className="product-form-intro">
        <h2 className="product-form-title">
          {isEditing ? (
            <Pencil aria-hidden="true" />
          ) : (
            <Box aria-hidden="true" />
          )}
          {isEditing ? 'Datos del producto' : 'Datos del nuevo producto'}
        </h2>
        <p>
          {isEditing
            ? 'Revisá los valores cargados y guardá los cambios cuando termines.'
            : 'Completá la información para incorporar una pieza al catálogo.'}
        </p>
      </header>
      <TextField
        className="form-field"
        name="nombre"
        value={values.nombre}
        onChange={(value) => handleChange('nombre', value)}
        isRequired
        isDisabled={isSubmitting}
        variant="secondary"
      >
        <Label>Nombre</Label>
        <Input
          id="product-name"
          autoComplete="off"
          placeholder="Nombre del producto"
        />
      </TextField>
      <div className="form-field product-form-field">
        <Label className="product-form-label" htmlFor="product-description">
          Descripción
        </Label>
        <TextArea
          id="product-description"
          name="descripcion"
          rows="4"
          placeholder="Describí materiales, terminaciones y características."
          value={values.descripcion}
          onChange={(event) => handleChange('descripcion', event.target.value)}
          disabled={isSubmitting}
        />
      </div>
      <div className="product-form-grid">
        <TextField
          className="form-field"
          name="sku"
          value={values.sku}
          onChange={(value) => handleChange('sku', value)}
          isDisabled={isSubmitting}
          variant="secondary"
        >
          <Label>SKU</Label>
          <Input
            id="product-sku"
            autoComplete="off"
            placeholder="Código interno (opcional)"
          />
        </TextField>
        <Checkbox
          className="product-featured-checkbox"
          isSelected={values.destacado}
          isDisabled={isSubmitting}
          onChange={(isSelected) => handleChange('destacado', isSelected)}
        >
          <Checkbox.Content>
            <Checkbox.Control>
              <Checkbox.Indicator />
            </Checkbox.Control>
            Producto destacado
          </Checkbox.Content>
        </Checkbox>
      </div>
      <Separator className="product-form-divider" />
      <div className="product-form-grid">
        <TextField
          className="form-field"
          name="precio"
          value={String(values.precio)}
          onChange={(value) => handleChange('precio', value)}
          isRequired
          isDisabled={isSubmitting}
          type="number"
          variant="secondary"
        >
          <Label>Precio</Label>
          <Input id="product-price" min="0" step="0.01" placeholder="0.00" />
        </TextField>
        <TextField
          className="form-field"
          name="stock"
          value={String(values.stock)}
          onChange={(value) => handleChange('stock', value)}
          isDisabled={isSubmitting}
          type="number"
          variant="secondary"
        >
          <Label>Stock</Label>
          <Input id="product-stock" min="0" step="1" placeholder="0" />
        </TextField>
      </div>
      <Separator className="product-form-divider" />
      <ProductImageUpload
        imageUrl={values.imagenUrl}
        onUpload={handleImageUpload}
        onImageUrlClear={() => {
          handleChange('imagenUrl', '');
          setImageUploadError('');
        }}
        disabled={isSubmitting || isUploadingImage}
        isUploading={isUploadingImage}
      />
      <TextField
        className="form-field"
        name="imagenUrl"
        value={values.imagenUrl}
        onChange={(value) => {
          handleChange('imagenUrl', value);
          setValidationError('');
          setImageUploadError('');
        }}
        isDisabled={isSubmitting}
        variant="secondary"
      >
        <Label>URL de imagen</Label>
        <Input
          id="product-image"
          inputMode="url"
          placeholder="/img/producto.png"
          type="text"
        />
      </TextField>
      <Separator className="product-form-divider" />
      <TextField
        className="form-field"
        name="medidas"
        value={values.medidas}
        onChange={(value) => handleChange('medidas', value)}
        isDisabled={isSubmitting}
        variant="secondary"
      >
        <Label>Medidas</Label>
        <Input
          id="product-measurements"
          placeholder="Ancho, alto y profundidad"
        />
      </TextField>
      <div className="form-field product-form-field">
        <Label className="product-form-label" htmlFor="product-manufacturing">
          Detalles de fabricación
        </Label>
        <TextArea
          id="product-manufacturing"
          name="detallesFabricacion"
          rows="4"
          placeholder="Añadí información sobre materiales o proceso de fabricación."
          value={values.detallesFabricacion}
          onChange={(event) =>
            handleChange('detallesFabricacion', event.target.value)
          }
          disabled={isSubmitting}
        />
      </div>
      {successMessage && (
        <p className="form-success" role="status">
          {successMessage}
        </p>
      )}
      {feedbackMessage && (
        <p className="error" role="alert">
          {feedbackMessage}
        </p>
      )}
      <Button
        className="btn-primary product-form-submit button-with-icon"
        type="submit"
        isDisabled={isSubmitting || isUploadingImage}
      >
        {isEditing ? <Check aria-hidden="true" /> : <Plus aria-hidden="true" />}
        {isSubmitting ? submittingLabel : submitLabel}
      </Button>
    </form>
  );
}

export default ProductForm;
