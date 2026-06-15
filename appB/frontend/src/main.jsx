import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './styles.css'
import keycloak from './keycloak.js';

keycloak.init({
  onLoad: 'check-sso',
  pkceMethod: 'S256',
  checkLoginIframe: false,
}).then(() => {
  ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  )

  // Garde le token à jour en arrière-plan pour que api.js dispose toujours d'un token valide
  setInterval(() => {
    if (keycloak.authenticated) {
      keycloak.updateToken(30).catch(() => keycloak.login());
    }
  }, 20000);
}).catch(e => {
  console.error("Failed to initialize Keycloak", e);
});
