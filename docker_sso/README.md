# SSO Keycloak — Installation Docker sur Debian

## Architecture des conteneurs

```
localhost:8080  →  Keycloak       (Authorization Server)
localhost:8000  →  Django         (Backend appA - Resource Server)
localhost:8081  →  Spring Boot    (Backend appB - Resource Server)
localhost:5173  →  Nginx          (Frontend appA - React buildé)
localhost:5174  →  Nginx          (Frontend appB - React buildé)
```

## Prérequis sur Debian

```bash
# 1. Installer Docker
sudo apt-get update
sudo apt-get install -y ca-certificates curl gnupg

sudo install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/debian/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
sudo chmod a+r /etc/apt/keyrings/docker.gpg

echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] \
  https://download.docker.com/linux/debian $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | \
  sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

sudo apt-get update
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin

# 2. Ajouter votre utilisateur au groupe docker (évite sudo à chaque fois)
sudo usermod -aG docker $USER
newgrp docker

# 3. Vérifier l'installation
docker --version
docker compose version
```

## Structure du projet attendue

Votre dossier de projet doit ressembler à :

```
SSO-Keycloak-main/
├── docker-compose.yml
├── realm-export.json          ← déjà dans votre projet
├── appA/
│   ├── django_auth/
│   │   ├── Dockerfile
│   │   ├── entrypoint.sh
│   │   ├── requirements.txt
│   │   └── ... (code Django)
│   └── frontend/
│       ├── Dockerfile
│       ├── nginx.conf
│       ├── .env.production
│       ├── src/
│       │   ├── keycloak.js    ← version avec import.meta.env
│       │   ├── api.js         ← version avec import.meta.env
│       │   └── ...
│       └── package.json
└── appB/
    ├── backend/
    │   ├── Dockerfile
    │   └── ... (code Spring Boot)
    └── frontend/
        ├── Dockerfile
        ├── nginx.conf
        ├── .env.production
        ├── src/
        │   ├── keycloak.js    ← version avec import.meta.env
        │   ├── api.js         ← version avec import.meta.env
        │   └── ...
        └── package.json
```

## Modifications à faire avant de lancer

### 1. Modifier settings.py de Django

Ouvrez `appA/django_auth/config/settings.py` et remplacez les lignes concernant
`SECRET_KEY`, `ALLOWED_HOSTS`, `CORS_ALLOWED_ORIGINS` et `KEYCLOAK_*`
par les versions qui lisent depuis `os.environ` (voir `settings_docker_patch.py`).

### 2. Remplacer keycloak.js et api.js

Dans `appA/frontend/src/` :
- Remplacez `keycloak.js` par la version avec `import.meta.env`
- Remplacez `api.js` par la version avec `import.meta.env`

Même chose dans `appB/frontend/src/`.

### 3. Copier les fichiers Docker fournis

Placez dans votre projet :
```bash
# Depuis le dossier où vous avez extrait les fichiers Docker
cp docker-compose.yml         SSO-Keycloak-main/
cp appA/django_auth/Dockerfile     SSO-Keycloak-main/appA/django_auth/
cp appA/django_auth/entrypoint.sh  SSO-Keycloak-main/appA/django_auth/
cp appA/django_auth/requirements.txt SSO-Keycloak-main/appA/django_auth/
cp appA/frontend/Dockerfile        SSO-Keycloak-main/appA/frontend/
cp appA/frontend/nginx.conf        SSO-Keycloak-main/appA/frontend/
cp appA/frontend/.env.production   SSO-Keycloak-main/appA/frontend/
cp appB/backend/Dockerfile         SSO-Keycloak-main/appB/backend/
cp appB/frontend/Dockerfile        SSO-Keycloak-main/appB/frontend/
cp appB/frontend/nginx.conf        SSO-Keycloak-main/appB/frontend/
cp appB/frontend/.env.production   SSO-Keycloak-main/appB/frontend/
```

## Lancement

```bash
cd SSO-Keycloak-main

# Premier lancement (build des images + démarrage)
docker compose up --build

# En arrière-plan
docker compose up --build -d

# Voir les logs en temps réel
docker compose logs -f

# Logs d'un service spécifique
docker compose logs -f keycloak
docker compose logs -f django
```

## Ordre de démarrage

Docker Compose respecte automatiquement l'ordre grâce aux `depends_on` :

1. **Keycloak** démarre en premier et importe automatiquement `realm-export.json`
   (realm `sso` avec clients `appA` et `appB` préconfigurés).
2. **Django** et **Spring Boot** démarrent une fois Keycloak healthy.
3. **Les frontends** démarrent une fois leurs backends respectifs prêts.

⚠️ Le premier démarrage est long (2-3 minutes) — Keycloak met du temps à
initialiser sa base de données interne. Attendez de voir :
```
keycloak | Keycloak 26.x.x on JVM (powered by Quarkus) started
```
avant d'ouvrir le navigateur.

## Vérification

```bash
# Keycloak
curl http://localhost:8080/realms/sso/.well-known/openid-configuration

# Django
curl http://localhost:8000/api/auth/public/ping/    # si vous avez cet endpoint
# ou directement tester /api/auth/profile/ avec un token

# Spring Boot
curl http://localhost:8081/api/public/ping
# → {"status":"ok","app":"appB"}

# Frontends
# Ouvrez http://localhost:5173 (appA)
# Ouvrez http://localhost:5174 (appB)
```

## Commandes utiles

```bash
# Arrêter tous les conteneurs
docker compose down

# Arrêter et supprimer les volumes (repart de zéro, perd la DB Django)
docker compose down -v

# Reconstruire un service spécifique
docker compose build django
docker compose up -d django

# Entrer dans un conteneur
docker compose exec django bash
docker compose exec keycloak bash

# Voir l'état des conteneurs
docker compose ps
```

## Dépannage

| Symptôme | Cause probable | Solution |
|---|---|---|
| `Connection refused` sur :8080 | Keycloak pas encore prêt | Attendre, vérifier `docker compose logs keycloak` |
| `invalid_token` côté Django | Keycloak URL injoignable depuis Django | Vérifier `KEYCLOAK_URL=http://keycloak:8080` dans docker-compose.yml |
| Page blanche côté React | Build Vite raté | `docker compose logs frontend-a` |
| CORS error | Frontend pointe sur mauvais port | Vérifier `.env.production` et `CORS_ALLOWED_ORIGINS` |
| `realm not found` | realm-export.json non importé | Vérifier le volume monté dans docker-compose.yml |
