import { useEffect, useRef, useState } from 'react';
import { Button } from '@heroui/react';

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

function ProductImageUpload({
  imageUrl,
  file,
  onFileChange,
  onImageUrlClear,
  disabled = false,
}) {
  const fileInputRef = useRef(null);
  const [previewUrl, setPreviewUrl] = useState(imageUrl);
  const [validationError, setValidationError] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(imageUrl);
      return undefined;
    }

    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file, imageUrl]);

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
    onFileChange(selectedFile);
  }

  function handleDrop(event) {
    event.preventDefault();
    setIsDragging(false);

    if (!disabled) {
      handleFiles(event.dataTransfer.files);
    }
  }

  function handleRemove() {
    if (file) {
      onFileChange(null);
      setValidationError('');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      return;
    }

    onImageUrlClear();
    setValidationError('');
  }

  return (
    <section
      className="product-image-field"
      aria-labelledby="product-image-label"
    >
      <div className="product-image-heading">
        <h3 id="product-image-label">Imagen del producto</h3>
        <p>
          Podés elegir un archivo para previsualizarlo o guardar una dirección
          de imagen en el campo URL.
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
                <strong>{file ? file.name : 'Imagen actual'}</strong>
                <span>
                  {file
                    ? 'Vista previa local; todavía no se guarda en el servidor.'
                    : 'Esta imagen se conserva mientras no cambies la URL.'}
                </span>
              </div>
              <Button
                className="product-image-action-button product-image-remove-button"
                type="button"
                isDisabled={disabled}
                onPress={handleRemove}
              >
                {file ? 'Cancelar reemplazo' : 'Quitar imagen'}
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
              className="product-image-action-button product-image-select-button"
              type="button"
              isDisabled={disabled}
              onPress={() => fileInputRef.current?.click()}
            >
              {previewUrl ? 'Reemplazar imagen' : 'Elegir imagen'}
            </Button>
          </div>
        </div>
        {validationError && (
          <p className="error" role="alert">
            {validationError}
          </p>
        )}
        {file && (
          <p className="product-image-storage-note" role="status">
            El backend actual solo guarda `imagenUrl` por JSON. Para guardar
            este archivo hace falta un endpoint multipart y almacenamiento
            persistente.
          </p>
        )}
      </div>
    </section>
  );
}

export default ProductImageUpload;
