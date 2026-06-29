# Application B (Spring Boot + React + Keycloak SSO)

Cette application est la **deuxième application** du dispositif SSO, partageant le
même realm Keycloak (`sso`) que l'Application A (Django + React).

## Architecture

- **Frontend** : React + Vite (port `5174`), client Keycloak `appB`
- **Backend** : Spring Boot 3 (port `8081`), resource server OAuth2 validant les
  JWT Keycloak via `issuer-uri`
- **Keycloak** : realm `sso` (port `8080`), partagé avec l'Application A

## Configuration Keycloak requise

Dans la console admin Keycloak (`http://localhost:8080`), realm `sso` :

### Client `appB`

*Clients → Create client*
- Client ID : `appB`
- Client type : `OpenID Connect`
- Client authentication : `OFF` (client public, PKCE)
- Standard flow : activé

*Settings* :
- Root URL : `http://localhost:5174`
- Valid redirect URIs : `http://localhost:5174/*`
- Valid post logout redirect URIs : `http://localhost:5174/*`
- Web origins : `http://localhost:5174`

*Advanced* :
- Proof Key for Code Exchange Code Challenge Method : `S256`

> Aucun nouvel utilisateur n'est nécessaire : un utilisateur déjà créé pour
> l'Application A peut se connecter directement sur l'Application B (c'est tout
> l'intérêt du SSO !).

## Lancer le backend

```bash
cd backend
./mvnw spring-boot:run
```

Variables d'environnement optionnelles (valeurs par défaut entre parenthèses) :
- `KEYCLOAK_ISSUER_URI` (`http://localhost:8080/realms/sso`)
- `CORS_ALLOWED_ORIGINS` (`http://localhost:5174`)

Endpoints :
- `GET /api/public/ping` : test sans authentification
- `GET /api/profile` : retourne les infos de l'utilisateur connecté (nécessite un Bearer token Keycloak)

## Lancer le frontend

```bash
cd frontend
npm install
npm run dev
```

Ouvrir `http://localhost:5174`.

## Tester le SSO entre les deux applications

1. Ouvrir l'Application A (`http://localhost:5173`) et se connecter via Keycloak.
2. Sans se déconnecter, ouvrir l'Application B (`http://localhost:5174`).
3. Grâce à la session SSO de Keycloak, l'Application B doit reconnaître
   l'utilisateur déjà connecté (le `check-sso` détecte la session existante)
   sans repasser par le formulaire de login.
4. Se déconnecter depuis l'une des deux applications doit également terminer la
   session sur l'autre (déconnexion SSO globale via Keycloak).
