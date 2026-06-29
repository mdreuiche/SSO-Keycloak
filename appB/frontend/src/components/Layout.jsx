import { Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export default function Layout({ children }) {
  const { user, login, register, logout } = useAuth();

  const handleLogout = () => {
    logout();
  };

  return (
    <div className="page">
      <nav>
        <ul>
          <li className="brand"><Link to="/">🅱️ Application B</Link></li>
          <li className="spacer"></li>
          {user ? (
            <>
              <li className="welcome">Bienvenue, <strong>{user.username}</strong></li>
              <li><Link to="/profile">Mon Profil</Link></li>
              <li><a href="#" onClick={(e) => { e.preventDefault(); handleLogout(); }}>Déconnexion</a></li>
            </>
          ) : (
            <>
              <li><a href="#" onClick={(e) => { e.preventDefault(); login(); }}>Connexion</a></li>
              <li><a href="#" onClick={(e) => { e.preventDefault(); register(); }}>Créer un compte</a></li>
            </>
          )}
        </ul>
      </nav>

      <div className="container">
        <div className="content">
          {children}
        </div>
      </div>

      <footer>
        <p>&copy; 2024 Application B. Tous droits réservés.</p>
      </footer>
    </div>
  );
}
