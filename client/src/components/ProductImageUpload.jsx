import { useRef, useState } from 'react';
import { Picture, TrashBin } from '@gravity-ui/icons';
import { Button } from '@heroui/react';
import { resolveImageUrl } from '../config/api';

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

function ProductImageUpload({
  imageUrl,
  onUpload,
  onImageUrlClear,
  disabled = false,
  isUploading = false,
}) {
  const fileInputRef = useRef(null);
  const [validationError, setValidationError] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  const previewUrl = resolveImageUrl(imageUrl);

  function handleFiles(files) {
    const selectedFile = files?.[0];

    if (!selectedFile) {
      return;
    }

    if (!ACCEPTED_IMAGE_TYPES.has(selectedFile.type)) {
      setValidationError('El archivo debe ser JPG, PNG, WebP o GIF.');
      return;
    }

    if (selectedFile.size > MAX_IMAGE_SIZE) {
      setValidationError('La imagen no puede superar los 5 MB.');
      return;
    }

    setValidationError('');
    onUpload(selectedFile);

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  function handleDrop(event) {
    event.preventDefault();
    setIsDragging(false);

    if (!disabled) {
      handleFiles(event.dataTransfer.files);
    }
  }

  function handleRemove() {
    onImageUrlClear();
    setValidationError('');

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  return (
    <section
      className="product-image-field"
      aria-labelledby="product-image-label"
    >
      <div className="product-image-heading">
        <h3 id="product-image-label">Imagen del producto</h3>
        <p>
          Elegí una imagen para guardarla en la base de datos o cargá una
          dirección existente en el campo URL.
        </p>
      </div>

      <div
        className={`product-image-dropzone${isDragging ? ' is-dragging' : ''}`}
        onDragEnter={(event) => {
          event.preventDefault();
          if (!disabled) {
            setIsDragging(true);
          }
        }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            setIsDragging(false);
          }
        }}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          className="product-image-file-input"
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          aria-label="Seleccionar imagen del producto"
          disabled={disabled}
          onChange={(event) => {
            handleFiles(event.target.files);
            event.target.value = '';
          }}
        />
        <div className="product-image-dropzone-content">
          {previewUrl && (
            <div className="product-image-preview">
              <img
                src={previewUrl}
                alt="Vista previa de la imagen del producto"
              />
              <div className="product-image-preview-copy">
                <strong>Imagen actual</strong>
                <span>Esta imagen queda guardada con el producto.</span>
              </div>
              <Button
                className="product-image-action-button product-image-remove-button button-with-icon"
                type="button"
                isDisabled={disabled}
                onPress={handleRemove}
              >
                <TrashBin aria-hidden="true" />
                Quitar imagen
              </Button>
            </div>
          )}
          <div className="product-image-dropzone-actions">
            <div className="product-image-dropzone-copy">
              <strong>
                {previewUrl
                  ? 'Arrastrá otra imagen para reemplazarla'
                  : 'Arrastrá una imagen hasta acá'}
              </strong>
              <span>JPG, PNG, WebP o GIF · hasta 5 MB</span>
            </div>
            <Button
              className="product-image-action-button product-image-select-button button-with-icon"
              type="button"
              isDisabled={disabled}
              onPress={() => fileInputRef.current?.click()}
            >
              <Picture aria-hidden="true" />
              {isUploading
                ? 'Guardando…'
                : previewUrl
                  ? 'Reemplazar imagen'
                  : 'Elegir imagen'}
            </Button>
          </div>
        </div>
        {validationError && (
          <p className="error" role="alert">
            {validationError}
          </p>
        )}
        {isUploading && (
          <p className="product-image-storage-note" role="status">
            Guardando imagen en la base de datos…
          </p>
        )}
      </div>
    </section>
  );
}

export default ProductImageUpload;
