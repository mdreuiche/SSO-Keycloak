import { Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export default function Home() {
  const { user, login, register } = useAuth();

  if (user) {
    return (
      <>
        <h1>Bienvenue sur l'Application B</h1>
        <p>Bonjour <strong>{user.username}</strong> ! 👋</p>
        <p>Vous êtes connecté via Keycloak (SSO) — la même session que sur l'Application A.</p>

        <h2 style={{ marginTop: '2rem' }}>Actions disponibles</h2>
        <div className="hero-actions">
          <Link to="/profile" className="btn">Accéder à mon profil</Link>
        </div>
      </>
    );
  }

  return (
    <>
      <h1>Bienvenue sur l'Application B</h1>
      <p>Veuillez vous connecter pour accéder à notre plateforme.</p>

      <div className="hero-actions">
        <a href="#" className="btn" onClick={(e) => { e.preventDefault(); login(); }}>Se connecter</a>
        <a href="#" className="btn btn-secondary" onClick={(e) => { e.preventDefault(); register(); }}>Créer un compte</a>
      </div>

      <div className="info-box">
        <h3>À propos de cette application</h3>
        <p>Cette application Spring Boot + React utilise le même realm Keycloak que l'Application A pour démontrer le SSO : connectez-vous une fois, accédez aux deux applications sans vous reconnecter.</p>
        <ul className="feature-list">
          <li>✅ Authentification centralisée via Keycloak (realm "sso")</li>
          <li>✅ Session partagée avec l'Application A</li>
          <li>✅ API REST sécurisée par JWT Keycloak (Spring Security)</li>
        </ul>
      </div>
    </>
  );
}
