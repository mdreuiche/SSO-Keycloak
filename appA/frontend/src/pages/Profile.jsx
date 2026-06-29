import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

function formatDate(value) {
  if (!value) return '—';
  const d = new Date(value);
  return d.toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const initial = user.username ? user.username[0].toUpperCase() : '?';
  const fullName = (user.first_name && user.last_name)
    ? `${user.first_name} ${user.last_name}`
    : null;
  const role = user.IsAdmin ? 'Administrateur' : 'Utilisateur';

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <div className="profile-header">
        <div className="avatar">{initial}</div>
        <div>
          <h1 style={{ marginBottom: '0.25rem' }}>Mon Profil</h1>
          <p style={{ marginBottom: 0 }}>Gérez les informations de votre compte.</p>
        </div>
      </div>

      <div className="user-info">
        <h2>Informations du compte</h2>

        <p><span><strong>Nom d'utilisateur :</strong></span><span>{user.username}</span></p>
        <p><span><strong>Email :</strong></span><span>{user.email}</span></p>
        <p><span><strong>Nom complet :</strong></span><span>{fullName || <em>Non renseigné</em>}</span></p>
        <p><span><strong>Role :</strong></span><span>{role}</span></p>
        <p><span><strong>Membre depuis :</strong></span><span>{formatDate(user.date_joined)}</span></p>
        <p><span><strong>Dernier accès :</strong></span><span>{formatDate(user.last_login)}</span></p>
      </div>

      <div className="btn-row">
        <Link to="/" className="btn btn-secondary">Retour à l'accueil</Link>
        <a href="#" className="btn" onClick={(e) => { e.preventDefault(); handleLogout(); }}>Se déconnecter</a>
      </div>
    </div>
  );
}
