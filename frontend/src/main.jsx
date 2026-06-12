import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './styles.css'
import keycloak from './keycloak.js';

keycloak.init({
  onLoad: 'login-required',
}).then(() => {
  ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  )
}).catch(e => {
  console.error("Failed to initialize Keycloak", e);
});
