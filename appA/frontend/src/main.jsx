import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './styles.css'
import keycloak from './keycloak.js';

keycloak.init({
  onLoad: 'check-sso',
  // silentCheckSsoRedirectUri: window.location.origin + '/silent-check-sso.html',
  pkceMethod: 'S256',
  checkLoginIframe: false,
}).then(() => {
  ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  )

  // Keep the token fresh in the background so api.js always has a valid one
  setInterval(() => {
    if (keycloak.authenticated) {
      keycloak.updateToken(30).catch(() => keycloak.login());
    }
  }, 20000);
}).catch(e => {
  console.error("Failed to initialize Keycloak", e);
});
