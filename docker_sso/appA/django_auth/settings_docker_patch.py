# ============================================================
# settings_docker_patch.py
# Ce fichier montre les lignes à modifier dans settings.py
# pour que Django fonctionne correctement dans Docker.
# ============================================================

# --- Remplacez ces lignes dans settings.py ---

import os

SECRET_KEY = os.environ.get('DJANGO_SECRET_KEY', 'django-insecure-change-me')

DEBUG = os.environ.get('DEBUG', 'False') == 'True'

ALLOWED_HOSTS = os.environ.get('ALLOWED_HOSTS', 'localhost,127.0.0.1').split(',')

# CORS : lire depuis variable d'environnement
CORS_ALLOWED_ORIGINS = os.environ.get(
    'CORS_ALLOWED_ORIGINS',
    'http://localhost:5173'
).split(',')

CORS_ALLOW_CREDENTIALS = True

# Keycloak
KEYCLOAK_URL = os.environ.get("KEYCLOAK_URL", "http://localhost:8080")
KEYCLOAK_REALM = os.environ.get("KEYCLOAK_REALM", "sso")
KEYCLOAK_AUDIENCE = os.environ.get("KEYCLOAK_AUDIENCE", "appA")
