import { useAuth } from '../AuthContext';

export default function ProtectedRoute({ children }) {
  const { user, loading, keycloak } = useAuth();

  if (loading) return <p>Chargement...</p>;

  if (!user) {
    keycloak.login();
    return <p>Redirection vers la connexion...</p>;
  }

  return children;
}
