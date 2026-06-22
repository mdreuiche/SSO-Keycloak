import { Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export default function Profile() {
  const { user, logout } = useAuth();

  if (!user) return null;

  const handleLogout = () => {
    logout();
  };

  const initial = user.username ? user.username[0].toUpperCase() : '?';
  const fullName = (user.first_name && user.last_name)
    ? `${user.first_name} ${user.last_name}`
    : null;
  const role = user.IsAdmin ? 'Administrateur' : 'Utilisateur';;

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <div className="profile-header">
        <div className="avatar">{initial}</div>
        <div>
          <h1 style={{ marginBottom: '0.25rem' }}>Mon Profil</h1>
          <p style={{ marginBottom: 0 }}>Informations provenant du token Keycloak et de l'API Spring Boot.</p>
        </div>
      </div>

      <div className="user-info">
        <h2>Informations du compte</h2>

        <p><span><strong>Nom d'utilisateur :</strong></span><span>{user.username}</span></p>
        <p><span><strong>Email :</strong></span><span>{user.email}</span></p>
        <p><span><strong>Nom complet :</strong></span><span>{fullName || <em>Non renseigné</em>}</span></p>
        <p><span><strong>Role :</strong></span><span>{role}</span></p>
        {user.message && (
          <p><span><strong>Message API :</strong></span><span>{user.message}</span></p>
        )}
      </div>

      <div className="btn-row">
        <Link to="/" className="btn btn-secondary">Retour à l'accueil</Link>
        <a href="#" className="btn" onClick={(e) => { e.preventDefault(); handleLogout(); }}>Se déconnecter</a>
      </div>
    </div>
  );
}
