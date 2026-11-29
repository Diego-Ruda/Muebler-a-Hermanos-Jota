import { NavLink } from 'react-router-dom';
import {
  ArrowUp,
  ArrowUpRight,
  CircleTree,
  Clock,
  Envelope,
  Heart,
  House,
  LayoutList,
  MapPin,
  Megaphone,
  Star,
} from '@gravity-ui/icons';

const logo = '/img/logo.svg';

const navLinks = [
  { to: '/', label: 'Inicio', Icon: House, end: true },
  { to: '/productos', label: 'Catálogo', Icon: LayoutList },
  { to: '/contacto', label: 'Contacto', Icon: Envelope },
];

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function Footer() {
  return (
    <footer className="footer" id="contacto">
      <div className="footer-accent" aria-hidden="true" />
      <div className="container footer-content">
        <div className="footer-brand">
          <NavLink
            to="/"
            className="logo logo-footer"
            aria-label="Inicio"
            onClick={scrollToTop}
          >
            <img src={logo} alt="" className="logo-img" />
            <span className="logo-text">HERMANOS JOTA</span>
          </NavLink>
          <p className="footer-brand-copy">
            Mueblería de diseño atemporal y sustentable. Cada pieza se fabrica
            para acompañarte durante años.
          </p>
          <div className="footer-badges">
            <span className="footer-badge">
              <Star aria-hidden="true" />
              Diseño atemporal
            </span>
            <span className="footer-badge">
              <CircleTree aria-hidden="true" />
              Producción responsable
            </span>
          </div>
        </div>

        <nav className="footer-column" aria-label="Navegación del footer">
          <h4 className="footer-column-title">
            <LayoutList aria-hidden="true" />
            Explorar
          </h4>
          <ul className="footer-link-list">
            {navLinks.map(({ to, label, Icon, end }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={end}
                  onClick={scrollToTop}
                  className={({ isActive }) =>
                    `footer-link${isActive ? ' is-active' : ''}`
                  }
                >
                  <Icon aria-hidden="true" />
                  {label}
                  <ArrowUpRight
                    className="footer-link-arrow"
                    aria-hidden="true"
                  />
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="footer-column">
          <h4 className="footer-column-title">
            <Megaphone aria-hidden="true" />
            Estamos acá
          </h4>
          <ul className="footer-contact-list">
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
          <NavLink to="/contacto" className="footer-cta" onClick={scrollToTop}>
            Hablemos
            <ArrowUpRight aria-hidden="true" />
          </NavLink>
        </div>
      </div>

      <div className="container footer-bottom">
        <p className="footer-credit">
          <Heart aria-hidden="true" />© 2026 Hermanos Jota. Hecho con oficio en
          Buenos Aires.
        </p>
        <button className="back-to-top" type="button" onClick={scrollToTop}>
          <ArrowUp aria-hidden="true" />
          Volver arriba
        </button>
      </div>
    </footer>
  );
}

export default Footer;
