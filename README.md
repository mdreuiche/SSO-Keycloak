# SSO Keycloak — Django + Spring Boot + React

Implémentation complète d'une solution **Single Sign-On (SSO)** avec Keycloak, démontrant l'authentification centralisée sur deux applications indépendantes : une première application avec un backend Django et une deuxième avec un backend Spring Boot, chacune disposant de son propre frontend React.

---

## Table des matières

- [Architecture](#architecture)
- [Stack technique](#stack-technique)
- [Flux d'authentification](#flux-dauthentification)
- [Prérequis](#prérequis)
- [Installation et lancement](#installation-et-lancement)
- [Configuration Keycloak](#configuration-keycloak)
- [Structure du projet](#structure-du-projet)
- [API Reference](#api-reference)
- [Sécurité](#sécurité)
- [Dépannage](#dépannage)

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Keycloak (realm "sso")                   │
│              Authorization Server — port 8080               │
│         Client appA (PKCE)    Client appB (PKCE)            │
└──────────────────┬──────────────────────┬───────────────────┘
                   │                      │
        ┌──────────▼──────────┐  ┌────────▼────────────┐
        │    Application A    │  │    Application B     │
        │                     │  │                      │
        │  React (port 5173)  │  │  React (port 5174)   │
        │  Django (port 8000) │  │  Spring Boot (8081)  │
        └─────────────────────┘  └──────────────────────┘
```

Un seul realm Keycloak (`sso`) gère l'authentification des deux applications. Une connexion sur l'une permet d'accéder à l'autre sans se reconnecter (SSO).

---

## Stack technique

| Composant | Technologie |
|---|---|
| Identity Provider (IdP) | Keycloak 26+ |
| Base de données Keycloak | PostgreSQL 16 |
| Backend Application A | Django 4.2 + Django REST Framework |
| Backend Application B | Spring Boot 3.3 + Java 17 |
| Frontend Application A | React 18 + Vite + keycloak-js |
| Frontend Application B | React 18 + Vite + keycloak-js |
| Serveur web (prod) | Nginx (Alpine) |
| Conteneurisation | Docker + Docker Compose |

---

## Flux d'authentification

Le projet utilise le flux **Authorization Code + PKCE** (Proof Key for Code Exchange), recommandé pour les Single Page Applications (SPA) sans `client_secret`.

```
1. L'utilisateur clique "Connexion" dans React
2. keycloak-js génère un code_verifier + code_challenge (SHA-256)
3. React redirige vers Keycloak /authorize + code_challenge
4. L'utilisateur s'authentifie sur Keycloak (login/MDP + OTP si activé)
5. Keycloak redirige vers React avec un authorization code
6. keycloak-js échange le code + code_verifier contre les tokens JWT
7. L'access token est stocké en mémoire JS (jamais en localStorage)
8. Chaque appel API envoie l'access token en Authorization: Bearer
9. Le backend valide le token localement via le JWKS de Keycloak
```

Le SSO fonctionne grâce à la session Keycloak : si l'utilisateur est déjà connecté sur appA, appB détecte la session existante (`check-sso`) et obtient automatiquement un token sans repasser par le formulaire de login.

---

## Prérequis

- Docker 24+ et Docker Compose v2
- Git
- Ports disponibles : `8080`, `8000`, `8081`, `5173`, `5174`

Pour l'installation de Docker sur Debian :

```bash
sudo apt-get update && sudo apt-get install -y ca-certificates curl gnupg
sudo install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/debian/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] \
  https://download.docker.com/linux/debian $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | \
  sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
sudo apt-get update && sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin
sudo usermod -aG docker $USER && newgrp docker
```

---

## Installation et lancement

### 1. Cloner le projet

```bash
git clone https://github.com/<votre-username>/SSO-Keycloak.git
cd SSO-Keycloak
```

### 2. Configurer les variables d'environnement

```bash
cp .env.example .env
nano .env
```

Remplissez les valeurs dans `.env` :

```env
SERVER_IP=<votre_ip_ou_localhost>   # ex: 10.10.11.38 ou localhost
POSTGRES_PASSWORD=votre_mot_de_passe_fort
KC_BOOTSTRAP_ADMIN_PASSWORD=votre_mot_de_passe_admin
DJANGO_SECRET_KEY=votre_cle_secrete_django_longue
DEBUG=False
```

> **Important :** Si vous accédez à l'application depuis une autre machine (pas `localhost`), mettez l'IP de votre serveur dans `SERVER_IP`. Puis rebuilder les frontends après avoir changé cette variable (voir [Modifier le code source](#modifier-le-code-source)).

### 3. Lancer tous les services

```bash
docker compose up -d --build
```

L'ordre de démarrage est automatiquement géré :
1. PostgreSQL (base de données Keycloak)
2. Keycloak (import automatique du realm `sso`)
3. Django + Spring Boot (démarrent une fois Keycloak healthy)
4. Les deux frontends React (servis par Nginx)

Le premier démarrage prend environ 2 à 3 minutes (Keycloak initialise sa base de données). Surveillez avec :

```bash
docker compose logs -f keycloak
# Attendez : "Keycloak 26.x.x on JVM ... started"
```

### 4. Accéder aux applications

| Application | URL |
|---|---|
| Application A (React) | http://localhost:5173 |
| Application B (React) | http://localhost:5174 |
| Keycloak Admin Console | http://localhost:8080/admin |
| API Django | http://localhost:8000/api/auth/ |
| API Spring Boot | http://localhost:8081/api/ |

> **Note :** Si vous accédez depuis une autre machine via l'IP du serveur (ex: `10.10.11.38`), la Web Crypto API de `keycloak-js` (nécessaire pour le PKCE) ne fonctionne qu'en contexte sécurisé (`https://` ou `localhost`). Utilisez un **tunnel SSH** pour y accéder via `localhost` :
>
> ```bash
> ssh -L 5173:localhost:5173 -L 5174:localhost:5174 -L 8080:localhost:8080 user@<SERVER_IP>
> ```
> Puis ouvrez `http://localhost:5173` dans votre navigateur.

---

## Configuration Keycloak

Le realm `sso` est importé automatiquement au démarrage depuis `realms/realm-export.json`. Si vous souhaitez reconfigurer manuellement :

### Clients

Deux clients sont préconfigurés dans le realm `sso` :

| Paramètre | appA | appB |
|---|---|---|
| Client ID | `appA` | `appB` |
| Client type | OpenID Connect | OpenID Connect |
| Client authentication | OFF (public) | OFF (public) |
| Standard flow | ✅ | ✅ |
| PKCE Method | S256 | S256 |
| Valid redirect URIs | `http://localhost:5173/*` | `http://localhost:5174/*` |
| Web origins | `http://localhost:5173` | `http://localhost:5174` |

### Rôles

Deux rôles realm sont disponibles :

- `user` : rôle par défaut assigné à tout nouvel utilisateur
- `Admin` : rôle donnant accès aux endpoints d'administration

Pour assigner le rôle `Admin` : *Users → sélectionnez l'utilisateur → Role mapping → Assign role → Admin*

### Créer un utilisateur de test

1. *Users → Add user*
2. Renseignez username, email, first name, last name
3. Onglet *Credentials → Set password* (décochez "Temporary")
4. Onglet *Role mapping → Assign role → user*

### MFA (optionnel)

Pour activer le TOTP (Google Authenticator / Authy) :

1. *Authentication → Flows → Browser → Browser - Conditional OTP → Conditional → Required*
2. Pour forcer un utilisateur existant : *Users → l'utilisateur → Required user actions → Configure OTP*

---

## Structure du projet

```
SSO-Keycloak/
├── docker-compose.yml          # Orchestration des 6 services Docker
├── .env.example                # Template des variables d'environnement
├── .gitignore
├── realms/
│   └── realm-export.json       # Configuration Keycloak (importée au démarrage)
│
├── appA/                       # Application A
│   ├── django_auth/            # Backend Django
│   │   ├── Dockerfile
│   │   ├── entrypoint.sh       # migrate + collectstatic + gunicorn
│   │   ├── requirements.txt
│   │   ├── accounts/
│   │   │   ├── authentication.py   # KeycloakJWTAuthentication (PyJWKClient)
│   │   │   ├── permissions.py      # IsAdmin (basé sur realm_access.roles)
│   │   │   ├── views.py            # ProfileView, UserListView, AdminPingView
│   │   │   ├── serializers.py
│   │   │   └── models.py           # UserProfile (avec keycloak_sub)
│   │   └── config/
│   │       └── settings.py
│   └── frontend/               # Frontend React
│       ├── Dockerfile          # Multi-stage: Node build → Nginx serve
│       ├── nginx.conf
│       ├── .env.production
│       └── src/
│           ├── keycloak.js     # Instance Keycloak (lit VITE_* env vars)
│           ├── main.jsx        # Init Keycloak + refresh token auto
│           ├── AuthContext.jsx # user, login, logout, register, isAdmin
│           ├── api.js          # Appels API avec Bearer token auto
│           └── components/
│               ├── ProtectedRoute.jsx
│               └── AdminRoute.jsx
│
└── appB/                       # Application B
    ├── backend/                # Backend Spring Boot
    │   ├── Dockerfile          # Multi-stage: Maven build → JRE runtime
    │   └── src/main/java/com/example/appb/
    │       ├── config/
    │       │   ├── SecurityConfig.java      # OAuth2 Resource Server + CORS
    │       │   ├── AudienceValidator.java   # Vérifie aud=appB
    │       │   └── KeycloakRoleConverter.java # realm_access.roles → ROLE_*
    │       └── controller/
    │           ├── ProfileController.java   # GET /api/profile
    │           ├── AdminController.java     # GET /api/admin/ping (ROLE_ADMIN)
    │           └── PublicController.java    # GET /api/public/ping
    └── frontend/               # Frontend React (même structure que appA)
```

---

## API Reference

### Application A — Django (port 8000)

Tous les endpoints protégés nécessitent le header : `Authorization: Bearer <access_token>`

| Méthode | Endpoint | Rôle requis | Description |
|---|---|---|---|
| GET | `/api/auth/profile/` | Authentifié | Profil de l'utilisateur connecté |
| GET | `/api/auth/users/` | `Admin` | Liste des utilisateurs Keycloak connus |
| GET | `/api/auth/admin/ping/` | `Admin` | Test d'accès endpoint admin |

### Application B — Spring Boot (port 8081)

| Méthode | Endpoint | Rôle requis | Description |
|---|---|---|---|
| GET | `/api/public/ping` | Public | Vérification que le serveur tourne |
| GET | `/api/profile` | Authentifié | Profil de l'utilisateur connecté |
| GET | `/api/admin/ping` | `ROLE_ADMIN` | Test d'accès endpoint admin |

### Tester avec Postman

**1. Obtenir un token (Direct Access Grant — uniquement pour les tests) :**

Activez "Direct Access Grants" sur le client dans Keycloak, puis :

```
POST http://<SERVER_IP>:8080/realms/sso/protocol/openid-connect/token
Content-Type: application/x-www-form-urlencoded

grant_type=password
client_id=appA
username=<votre_user>
password=<votre_password>
scope=openid profile email
```

**2. Appeler une API protégée :**

```
GET http://<SERVER_IP>:8000/api/auth/profile/
Authorization: Bearer <access_token>
```

---

## Sécurité

### Ce qui est en place

- **Authorization Code + PKCE (S256)** : pas de `client_secret` côté navigateur, le `code_verifier` protège l'échange du code d'autorisation.
- **Validation JWT stricte** : signature RS256 via JWKS, vérification de l'issuer, de l'expiration et de l'audience.
- **Audience dédiée par application** : un token `appA` ne peut pas être utilisé sur l'API de `appB` (et inversement), grâce aux mappers d'audience Keycloak et à la vérification côté backend.
- **RBAC** : les endpoints admin sont protégés par le rôle Keycloak `Admin`, vérifié côté backend (pas uniquement côté UI).
- **Tokens en mémoire JS** : `keycloak-js` garde les tokens en mémoire (pas dans `localStorage`), réduisant la surface d'attaque XSS.
- **Content Security Policy (CSP)** : headers CSP dans `index.html` limitant `script-src`, `connect-src`, `object-src`.
- **Refresh automatique** : le token est rafraîchi silencieusement toutes les 20 secondes si l'utilisateur est connecté.

### Points à renforcer en production

- Activer **HTTPS** sur tous les services (Keycloak, backends, frontends) — obligatoire pour la Web Crypto API sans tunnel SSH.
- Changer `KC_START_DEV` en `KC_START` avec configuration TLS pour Keycloak.
- Utiliser un vrai serveur de base de données avec mot de passe fort.
- Mettre `DEBUG=False` dans Django.
- Configurer le **Front-Channel Logout** pour une déconnexion synchronisée entre les deux applications.

---

## Commandes utiles

```bash
# Démarrer tous les services
docker compose up -d

# Arrêter tous les services
docker compose down

# Voir les logs d'un service
docker compose logs -f keycloak
docker compose logs -f django
docker compose logs -f springboot

# État des conteneurs
docker compose ps

# Rebuilder un service après modification du code
docker compose build django && docker compose up -d django
docker compose build springboot && docker compose up -d springboot
docker compose build frontend-a && docker compose up -d frontend-a

# Repartir de zéro (supprime les volumes)
docker compose down -v && docker compose up -d --build

# Entrer dans un conteneur
docker compose exec django bash
docker compose exec keycloak bash
```

### Modifier le code source

Après toute modification de code, rebuilder le service concerné :

| Modification | Commande |
|---|---|
| Code Django | `docker compose build django && docker compose up -d django` |
| Code Spring Boot | `docker compose build springboot && docker compose up -d springboot` |
| Code React appA | `docker compose build frontend-a && docker compose up -d frontend-a` |
| Code React appB | `docker compose build frontend-b && docker compose up -d frontend-b` |
| Variables `.env` uniquement | `docker compose up -d <service>` (pas besoin de build) |

---

## Dépannage

| Symptôme | Cause probable | Solution |
|---|---|---|
| Page blanche React | Token Keycloak non initialisé | Vérifier la console F12, relancer avec `docker compose up -d frontend-a` |
| `Web Crypto API is not available` | Accès via IP (non-localhost) sans HTTPS | Utiliser un tunnel SSH ou activer HTTPS |
| `CORS policy blocked` | Origine non autorisée dans Keycloak | Ajouter l'URL dans Web origins du client Keycloak |
| `invalid_token — audience` | Mauvais token utilisé sur la mauvaise API | Utiliser `client_id=appA` pour appA et `client_id=appB` pour appB |
| `password authentication failed` | Volume PostgreSQL périmé | `docker compose down -v && docker volume rm <volume> && docker compose up -d` |
| `Timeout — 3rd party iframe` | Chrome bloque les iframes tiers | Ajouter `checkLoginIframe: false` dans `keycloak.init()` |
| Django `no such column: keycloak_sub` | Migration non appliquée | `docker compose exec django python manage.py migrate` |
| Keycloak `Unrecognized field` au démarrage | `realm-export.json` trop récent pour la version Docker | Mettre à jour l'image Keycloak vers `latest` |
