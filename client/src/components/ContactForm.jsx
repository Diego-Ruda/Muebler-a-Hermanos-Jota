import { useState } from 'react';
import { PaperPlane } from '@gravity-ui/icons';
import {
  Button,
  Description,
  FieldError,
  Input,
  Label,
  TextArea,
  TextField,
} from '@heroui/react';
import { useAlerts } from './AlertsProvider';
import { CONTACT_API_URL } from '../config/api';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_NOMBRE_LENGTH = 120;
const MAX_MENSAJE_LENGTH = 2000;
const EMPTY_FORM = { nombre: '', email: '', mensaje: '' };

function validateContact({ nombre, email, mensaje }) {
  const errors = {};

  if (!nombre.trim()) {
    errors.nombre = 'Ingresá tu nombre.';
  } else if (nombre.trim().length > MAX_NOMBRE_LENGTH) {
    errors.nombre = `El nombre no puede superar los ${MAX_NOMBRE_LENGTH} caracteres.`;
  }

  if (!email.trim()) {
    errors.email = 'Ingresá tu correo electrónico.';
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = 'Ingresá un correo electrónico válido.';
  }

  if (!mensaje.trim()) {
    errors.mensaje = 'Ingresá tu mensaje.';
  } else if (mensaje.trim().length > MAX_MENSAJE_LENGTH) {
    errors.mensaje = `El mensaje no puede superar los ${MAX_MENSAJE_LENGTH} caracteres.`;
  }

  return errors;
}

function ContactField({
  autoComplete,
  description,
  error,
  id,
  label,
  maxLength,
  name,
  onChange,
  placeholder,
  rows,
  type = 'text',
  value,
}) {
  return (
    <TextField
      className="auth-field"
      fullWidth
      isInvalid={Boolean(error)}
      isRequired
      maxLength={maxLength}
      name={name}
      onChange={(nextValue) => onChange(name, nextValue)}
      type={type}
      value={value}
      variant="secondary"
    >
      <Label className="auth-label">{label}</Label>
      {rows ? (
        <TextArea
          className="auth-input contact-textarea"
          id={id}
          placeholder={placeholder}
          rows={rows}
        />
      ) : (
        <Input
          autoComplete={autoComplete}
          className="auth-input"
          id={id}
          placeholder={placeholder}
        />
      )}
      {description && (
        <Description className="auth-field-description">
          {description}
        </Description>
      )}
      {error && <FieldError>{error}</FieldError>}
    </TextField>
  );
}

function ContactForm() {
  const { showAlert } = useAlerts();
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(name, value) {
    setFormData((currentData) => ({ ...currentData, [name]: value }));
    setErrors((currentErrors) => ({ ...currentErrors, [name]: '' }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const validationErrors = validateContact(formData);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      showAlert({
        severity: 'warning',
        title: 'Revisá los datos',
        message: 'Hay campos incompletos o incorrectos en el formulario.',
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(CONTACT_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre: formData.nombre.trim(),
          email: formData.email.trim(),
          mensaje: formData.mensaje.trim(),
        }),
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const details = Array.isArray(data?.errores)
          ? data.errores.join('. ')
          : '';
        throw new Error(
          details
            ? `${data?.mensaje || 'Datos inválidos'}: ${details}`
            : data?.mensaje || 'No se pudo enviar el mensaje.'
        );
      }

      showAlert({
        severity: 'success',
        title: 'Mensaje enviado correctamente.',
        message: 'Te vamos a responder a la brevedad.',
      });
      setFormData(EMPTY_FORM);
    } catch (submitError) {
      showAlert({
        severity: 'error',
        title: 'No se pudo enviar el mensaje',
        message:
          submitError instanceof TypeError
            ? 'No pudimos conectarnos con el servidor. Intentá nuevamente.'
            : submitError.message || 'Intentá nuevamente en unos minutos.',
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="auth-form contact-form" onSubmit={handleSubmit} noValidate>
      <ContactField
        autoComplete="name"
        error={errors.nombre}
        id="contact-name"
        label="Nombre"
        maxLength={MAX_NOMBRE_LENGTH}
        name="nombre"
        onChange={handleChange}
        placeholder="Tu nombre"
        value={formData.nombre}
      />
      <ContactField
        autoComplete="email"
        error={errors.email}
        id="contact-email"
        label="Correo electrónico"
        name="email"
        onChange={handleChange}
        placeholder="tu@email.com"
        type="email"
        value={formData.email}
      />
      <ContactField
        description={`Máximo ${MAX_MENSAJE_LENGTH} caracteres.`}
        error={errors.mensaje}
        id="contact-message"
        label="Mensaje"
        maxLength={MAX_MENSAJE_LENGTH}
        name="mensaje"
        onChange={handleChange}
        placeholder="Contanos qué necesitás..."
        rows={5}
        value={formData.mensaje}
      />
      <Button
        className="auth-submit button-with-icon"
        fullWidth
        isDisabled={isSubmitting}
        size="lg"
        type="submit"
      >
        <PaperPlane aria-hidden="true" />
        {isSubmitting ? 'Enviando…' : 'Enviar mensaje'}
      </Button>
    </form>
  );
}

export default ContactForm;
