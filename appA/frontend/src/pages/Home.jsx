import { Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export default function Home() {
  const { user, login, register } = useAuth();

  if (user) {
    return (
      <>
        <h1>Bienvenue sur Notre Plateforme</h1>
        <p>Bonjour <strong>{user.username}</strong> ! 👋</p>
        <p>Vous êtes correctement connecté via Keycloak (SSO).</p>

        <h2 style={{ marginTop: '2rem' }}>Actions disponibles</h2>
        <div className="hero-actions">
          <Link to="/profile" className="btn">Accéder à mon profil</Link>
        </div>
      </>
    );
  }

  return (
    <>
      <h1>Bienvenue sur Notre Plateforme</h1>
      <p>Veuillez vous connecter pour accéder à notre plateforme.</p>

      <div className="hero-actions">
        <a href="#" className="btn" onClick={(e) => { e.preventDefault(); login(); }}>Se connecter</a>
        <a href="#" className="btn btn-secondary" onClick={(e) => { e.preventDefault(); register(); }}>Créer un compte</a>
      </div>

      <div className="info-box">
        <h3>À propos de notre plateforme</h3>
        <p>Cette application utilise Keycloak pour l'authentification unique (SSO), avec une API Django REST Framework et un frontend React.</p>
        <ul className="feature-list">
          <li>✅ Authentification centralisée via Keycloak</li>
          <li>✅ Connexion / Déconnexion via Keycloak</li>
          <li>✅ Gestion de profil utilisateur</li>
          <li>✅ API REST sécurisée par JWT Keycloak</li>
        </ul>
      </div>
    </>
  );
}