import { Envelope, Person, PersonGear, ShieldCheck } from '@gravity-ui/icons';
import { useAuth } from '../auth/AuthContext';

function ProfilePage() {
  const { user, role } = useAuth();

  return (
    <main>
      <section className="page-hero container">
        <span className="section-tag">
          <Person aria-hidden="true" />
          MI CUENTA
        </span>
        <h1 className="profile-title">
          <PersonGear
            className="section-heading-icon section-heading-icon--title"
            aria-hidden="true"
          />
          PERFIL
        </h1>
      </section>
      <section className="container auth-container">
        <div className="form-card profile-card">
          <header className="profile-card-header">
            <span className="profile-card-icon" aria-hidden="true">
              <PersonGear />
            </span>
            <div>
              <h2>Datos personales</h2>
              <p>Revisá la información asociada a tu cuenta.</p>
            </div>
          </header>
          <dl className="profile-details">
            <div className="profile-detail-row">
              <dt>
                <Person aria-hidden="true" />
                Nombre
              </dt>
              <dd>{user.nombre}</dd>
            </div>
            <div className="profile-detail-row">
              <dt>
                <Envelope aria-hidden="true" />
                Correo electrónico
              </dt>
              <dd>{user.email}</dd>
            </div>
            <div className="profile-detail-row">
              <dt>
                <ShieldCheck aria-hidden="true" />
                Rol
              </dt>
              <dd>{role}</dd>
            </div>
          </dl>
        </div>
      </section>
    </main>
  );
}

export default ProfilePage;
