import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import Alert from '../components/Alert';

function getStrength(value) {
  let score = 0;
  if (value.length >= 8) score++;
  if (value.length >= 12) score++;
  if (/[A-Z]/.test(value)) score++;
  if (/[0-9]/.test(value)) score++;
  if (/[^A-Za-z0-9]/.test(value)) score++;

  const levels = [
    { width: '0%', color: '#eee', text: '' },
    { width: '20%', color: '#e74c3c', text: 'Très faible' },
    { width: '40%', color: '#e67e22', text: 'Faible' },
    { width: '60%', color: '#f1c40f', text: 'Moyen' },
    { width: '80%', color: '#2ecc71', text: 'Bon' },
    { width: '100%', color: '#27ae60', text: 'Excellent' },
  ];
  return value.length === 0 ? levels[0] : levels[Math.min(score, 5)];
}

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ username: '', email: '', password1: '', password2: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showPw1, setShowPw1] = useState(false);
  const [showPw2, setShowPw2] = useState(false);
  const [loading, setLoading] = useState(false);

  const strength = useMemo(() => getStrength(form.password1), [form.password1]);
  const pwMatchColor = form.password2.length === 0
    ? '#ddd'
    : (form.password1 === form.password2 ? '#2ecc71' : '#e74c3c');

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      await signup(form);
      setSuccess('Compte créé avec succès ! Redirection vers la connexion...');
      setTimeout(() => navigate('/login'), 1000);
    } catch (err) {
      const data = err.data || {};
      const firstError = Object.values(data)[0];
      setError(Array.isArray(firstError) ? firstError[0] : (firstError || 'Une erreur est survenue.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '480px', margin: '0 auto' }}>
      <h1>Créer un nouveau compte</h1>
      <p>Remplissez le formulaire ci-dessous pour créer un compte.</p>

      <Alert type="error">{error}</Alert>
      <Alert type="success">{success}</Alert>

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="username">Nom d'utilisateur</label>
          <input
            type="text"
            id="username"
            name="username"
            placeholder="Entrez un nom d'utilisateur"
            value={form.username}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input
            type="email"
            id="email"
            name="email"
            placeholder="Entrez votre email"
            value={form.email}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="password1">Mot de passe</label>
          <div className="input-wrapper">
            <input
              type={showPw1 ? 'text' : 'password'}
              id="password1"
              name="password1"
              placeholder="Entrez un mot de passe (min. 8 caractères)"
              value={form.password1}
              onChange={handleChange}
              required
            />
            <button type="button" className="toggle-password" onClick={() => setShowPw1((s) => !s)} aria-label="Afficher le mot de passe">
              {showPw1 ? '🙈' : '👁️'}
            </button>
          </div>
          <div className="strength-meter">
            <div className="strength-meter-bar" style={{ width: strength.width, backgroundColor: strength.color }} />
          </div>
          <small className="strength-label">{strength.text}</small>
          <small className="hint">Le mot de passe doit contenir au moins 8 caractères.</small>
        </div>

        <div className="form-group">
          <label htmlFor="password2">Confirmer le mot de passe</label>
          <div className="input-wrapper">
            <input
              type={showPw2 ? 'text' : 'password'}
              id="password2"
              name="password2"
              placeholder="Confirmez votre mot de passe"
              value={form.password2}
              onChange={handleChange}
              required
              style={{ borderColor: pwMatchColor }}
            />
            <button type="button" className="toggle-password" onClick={() => setShowPw2((s) => !s)} aria-label="Afficher le mot de passe">
              {showPw2 ? '🙈' : '👁️'}
            </button>
          </div>
        </div>

        <button type="submit" disabled={loading}>
          {loading ? 'Création...' : 'Créer mon compte'}
        </button>
      </form>

      <div className="link-text">
        Vous avez déjà un compte ? <Link to="/login">Se connecter</Link>
      </div>
    </div>
  );
}
