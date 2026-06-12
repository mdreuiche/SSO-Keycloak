import { Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import keycloak from "../keycloak";



export default function Home() {
  const { user } = useAuth();

  if (user) {
    return (
      <>
        <h1>Bienvenue sur Notre Plateforme</h1>
        <p>Bonjour <strong>{user.username}</strong> ! 👋</p>
        <p>Vous êtes correctement connecté à notre plateforme.</p>

        <h2 style={{ marginTop: '2rem' }}>Actions disponibles</h2>
        <div className="hero-actions">
          <Link to="/profile" className="btn">Accéder à mon profil</Link>
        </div>
      </>
    );
  }
console.log("TOKEN:", keycloak.token);

console.log("TOKEN PARSED:", keycloak.tokenParsed);
  return (
    
    <>
      <h1>Bienvenue sur Notre Plateforme</h1>
      <p>Veuillez vous connecter ou créer un compte pour accéder à notre plateforme.</p>
      
      <div className="hero-actions">
        <Link to="/login" className="btn">Se connecter</Link>
        <Link to="/signup" className="btn btn-secondary">Créer un compte</Link>
      </div>

      <div className="info-box">
        <h3>À propos de notre plateforme</h3>
        <p>Cette application offre un système d'authentification sécurisé, avec une API Django REST Framework et un frontend React.</p>
        <ul className="feature-list">
          <li>✅ Inscription sécurisée</li>
          <li>✅ Connexion / Déconnexion par token</li>
          <li>✅ Gestion de profil utilisateur</li>
          <li>✅ API REST découplée du frontend</li>
        </ul>
      </div>
    </>
  );
}
