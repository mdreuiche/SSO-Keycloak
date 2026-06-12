import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="page">
      <nav>
        <ul>
          <li className="brand"><Link to="/">🔐 Auth Django</Link></li>
          <li className="spacer"></li>
          {user ? (
            <>
              <li className="welcome">Bienvenue, <strong>{user.username}</strong></li>
              <li><Link to="/profile">Mon Profil</Link></li>
              <li><a href="#" onClick={(e) => { e.preventDefault(); handleLogout(); }}>Déconnexion</a></li>
            </>
          ) : (
            <>
              <li><Link to="/login">Connexion</Link></li>
              <li><Link to="/signup">Inscription</Link></li>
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
        <p>&copy; 2024 Application d'Authentification Django. Tous droits réservés.</p>
      </footer>
    </div>
  );
}
