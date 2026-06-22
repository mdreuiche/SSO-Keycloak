import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import keycloak from './keycloak';
import { api } from './api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  

  const refreshProfile = useCallback(async () => {
    if (!keycloak.authenticated) {
      setUser(null);
      setLoading(false);
      return;
    }

    const tokenInfo = keycloak.tokenParsed || {};
    const realmRoles = tokenInfo.realm_access?.roles || [];
    const clientRoles = tokenInfo.resource_access?.[keycloak.clientId]?.roles || [];
    const allRoles = [...realmRoles, ...clientRoles];
    setUser({
      username: tokenInfo.preferred_username,
      email: tokenInfo.email,
      first_name: tokenInfo.given_name,
      last_name: tokenInfo.family_name,
      roles: allRoles,
      IsAdmin: realmRoles.some((r) => r.toLowerCase() === 'admin'),
    });

    try {
      const data = await api.getProfile();
      setUser((prev) => ({ ...prev, ...data }));
    } catch (e) {
      // L'API Spring Boot peut ne pas (encore) connaître cet utilisateur, ce n'est pas bloquant
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  const login = () => keycloak.login();
  const register = () => keycloak.register();
  const logout = () => keycloak.logout({ redirectUri: window.location.origin });

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshProfile, keycloak }}>
      {children}
    </AuthContext.Provider> 
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
