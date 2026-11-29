import { Card, Separator } from '@heroui/react';
import { ArrowLeft, Clock, Envelope, MapPin } from '@gravity-ui/icons';
import { NavLink } from 'react-router-dom';
import ContactForm from '../components/ContactForm';

function ContactPage() {
  return (
    <main className="auth-page contact-page">
      <Card className="auth-card contact-panel">
        <section className="auth-editorial" aria-label="Hermanos Jota">
          <div className="auth-editorial-copy">
            <span className="auth-brand">HERMANOS JOTA</span>
            <h1>Hablemos de tu espacio.</h1>
            <p>
              Contanos qué estás buscando y te ayudamos a encontrar la pieza
              indicada para tu casa.
            </p>
            <ul className="contact-info-list">
              <li>
                <MapPin aria-hidden="true" />
                <div>
                  <span>Showroom</span>
                  <strong>Av. San Juan 2847, CABA</strong>
                </div>
              </li>
              <li>
                <Clock aria-hidden="true" />
                <div>
                  <span>Horarios</span>
                  <strong>Lunes a Sábado · 10 a 19 h</strong>
                </div>
              </li>
              <li>
                <Envelope aria-hidden="true" />
                <div>
                  <span>Escribinos</span>
                  <a href="mailto:info@hermanosjota.com.ar">
                    info@hermanosjota.com.ar
                  </a>
                </div>
              </li>
            </ul>
          </div>
          <NavLink
            to="/"
            className="auth-home-link button-with-icon"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            <ArrowLeft aria-hidden="true" />
            Volver a la tienda
          </NavLink>
        </section>

        <Card.Content className="auth-content">
          <header className="auth-heading">
            <span className="section-tag">CONTACTO</span>
            <h2>Estamos para ayudarte</h2>
            <p>Dejá tus datos y te respondemos a la brevedad.</p>
          </header>
          <Separator className="auth-divider" />
          <ContactForm />
        </Card.Content>
      </Card>
    </main>
  );
}

export default ContactPage;
