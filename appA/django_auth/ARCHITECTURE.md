# Architecture et Structure du Projet

## Vue d'ensemble

Cette application Django implémente un système d'authentification complet avec les fonctionnalités suivantes:
- Inscription d'utilisateurs
- Connexion/Déconnexion
- Gestion de profil
- Interface web moderne et responsive

## Structure des répertoires

```
django_auth/
│
├── config/                     # Configuration principale du projet
│   ├── __init__.py
│   ├── settings.py            # Configuration Django (INSTALLED_APPS, DATABASES, etc.)
│   ├── urls.py                # Routage principal des URLs
│   ├── wsgi.py                # Configuration WSGI pour déploiement
│   └── asgi.py                # Configuration ASGI (si utilisé)
│
├── accounts/                   # Application Django pour l'authentification
│   ├── migrations/             # Fichiers de migration de base de données
│   │   └── __init__.py
│   ├── __init__.py
│   ├── admin.py               # Configuration du panneau admin Django
│   ├── apps.py                # Configuration de l'application
│   ├── forms.py               # Formulaires Django pour validation
│   ├── models.py              # Modèles de base de données (UserProfile)
│   ├── signals.py             # Signaux Django (création auto de profil)
│   ├── tests.py               # Tests unitaires
│   ├── urls.py                # Routage des URLs pour l'app accounts
│   └── views.py               # Vues (signup, login, logout, profile)
│
├── templates/                  # Templates HTML
│   ├── base.html              # Template de base (layout commun)
│   ├── home.html              # Page d'accueil
│   └── accounts/
│       ├── login.html         # Page de connexion
│       ├── signup.html        # Page d'inscription
│       └── profile.html       # Page de profil utilisateur
│
├── static/                     # Fichiers statiques (CSS, JS, images)
│   └── (fichiers CSS/JS à ajouter)
│
├── manage.py                   # Utilitaire de ligne de commande Django
├── requirements.txt            # Dépendances Python
│
├── run.bat                     # Script de démarrage (Windows)
├── run.sh                      # Script de démarrage (Linux/macOS)
│
├── README.md                   # Documentation complète
├── QUICKSTART.md              # Guide de démarrage rapide
├── ARCHITECTURE.md            # Ce fichier
├── .env.example               # Exemple de variables d'environnement
├── .gitignore                 # Fichiers à ignorer en Git
│
└── db.sqlite3                 # Base de données SQLite (créée après migration)
```

## Flux de données

### Inscription (Signup)
```
1. Utilisateur accède à /accounts/signup/
2. Affichage du formulaire d'inscription
3. Utilisateur remplit les champs (username, email, password)
4. Soumission du formulaire (POST)
5. Validation des données (forms.py)
6. Création de l'utilisateur (User model)
7. Signal Django crée automatiquement UserProfile
8. Redirection vers page de connexion avec message de succès
```

### Connexion (Login)
```
1. Utilisateur accède à /accounts/login/
2. Affichage du formulaire de connexion
3. Utilisateur entre ses identifiants
4. Authentification par Django (authenticate)
5. Création de session
6. Redirection vers page d'accueil
7. Barre de navigation affiche le nom d'utilisateur
```

### Profil utilisateur (Profile)
```
1. Utilisateur accède à /accounts/profile/
2. Vérification de l'authentification (login_required)
3. Récupération des données de l'utilisateur
4. Affichage des informations (username, email, date d'inscription, etc.)
5. Options de déconnexion et retour à l'accueil
```

## Modèles de données

### User (Django intégré)
```
- id
- username (unique)
- email (unique)
- password (hashé)
- first_name
- last_name
- date_joined
- last_login
- is_active
- is_staff
- is_superuser
```

### UserProfile (Modèle étendu)
```
- id
- user (OneToOne → User)
- bio (TextField, optionnel)
- avatar (ImageField, optionnel)
- phone_number (CharField, optionnel)
- created_at (DateTimeField)
- updated_at (DateTimeField)
```

## Sécurité

### Protection CSRF
- Tokens CSRF sur tous les formulaires
- Vérification automatique par Django

### Hachage des mots de passe
- Utilise PBKDF2 par défaut
- Configuration personnalisable dans settings.py

### Sessions
- Session-based authentication
- Cookies sécurisés
- Timeout configurable

### Validation
- Validation côté serveur des formulaires
- Validation des mots de passe (min 8 caractères)
- Vérification des doublons (username, email)

## Configuration Django

### INSTALLED_APPS
```python
- django.contrib.admin       # Panneau d'administration
- django.contrib.auth        # Système d'authentification
- django.contrib.contenttypes # Système de contenu
- django.contrib.sessions    # Gestion des sessions
- django.contrib.messages    # Système de messages
- accounts                   # Application d'authentification
```

### Middleware
```python
- SecurityMiddleware         # Sécurité
- SessionMiddleware         # Gestion des sessions
- CommonMiddleware          # Fonctionnalités communes
- CsrfViewMiddleware        # Protection CSRF
- AuthenticationMiddleware   # Authentification
- MessageMiddleware         # Système de messages
- XFrameOptionsMiddleware   # Protection Clickjacking
```

## URLs et vues

| URL | Méthode | Vue | Description |
|-----|---------|-----|-------------|
| `/` | GET | TemplateView | Page d'accueil |
| `/accounts/signup/` | GET, POST | signup | Inscription utilisateur |
| `/accounts/login/` | GET, POST | login_view | Connexion utilisateur |
| `/accounts/logout/` | GET | logout_view | Déconnexion |
| `/accounts/profile/` | GET | profile | Page de profil (protégée) |
| `/admin/` | GET, POST | admin | Panneau d'administration Django |

## Dépendances

```
Django==4.2.0          # Framework web
Pillow==10.0.0         # Traitement d'images (pour avatar)
```

## Configuration du serveur

### Développement
```bash
python manage.py runserver      # Serveur par défaut (127.0.0.1:8000)
python manage.py runserver 0.0.0.0:8000  # Accessible de tous les appareils
```

### Production
- Utiliser Gunicorn ou uWSGI
- Configurer Nginx ou Apache en proxy
- Utiliser une base de données réelle (PostgreSQL)
- Mettre DEBUG=False
- Configurer les domaines dans ALLOWED_HOSTS

## Gestion des bases de données

### Créer des migrations
```bash
python manage.py makemigrations
python manage.py makemigrations accounts
```

### Appliquer les migrations
```bash
python manage.py migrate
python manage.py migrate accounts
```

### Afficher les migrations SQL
```bash
python manage.py sqlmigrate accounts 0001
```

## Gestion des utilisateurs

### Créer un superuser (admin)
```bash
python manage.py createsuperuser
```

### Créer un utilisateur en ligne de commande
```bash
python manage.py shell
>>> from django.contrib.auth.models import User
>>> User.objects.create_user('username', 'email@example.com', 'password')
```

### Accéder à l'admin
```
http://localhost:8000/admin/
```

## Tests

### Exécuter tous les tests
```bash
python manage.py test
```

### Tests spécifiques à l'app accounts
```bash
python manage.py test accounts
```

### Avec verbose
```bash
python manage.py test accounts -v 2
```

### Tests spécifiques
```bash
python manage.py test accounts.tests.SignupTestCase
python manage.py test accounts.tests.LoginTestCase
```

## Points d'extension

### Futures fonctionnalités possibles

1. **Réinitialisation de mot de passe**
   - Envoyer un email avec lien de réinitialisation
   - Vérifier le token et réinitialiser

2. **Vérification d'email**
   - Envoyer un email de confirmation
   - Vérifier avant d'activer le compte

3. **Authentification OAuth**
   - Google OAuth
   - GitHub OAuth
   - Facebook OAuth

4. **Authentification à deux facteurs (2FA)**
   - TOTP (Google Authenticator)
   - SMS

5. **Gestion des rôles**
   - Groupes Django
   - Permissions granulaires
   - Rôles personnalisés

6. **API REST**
   - Django REST Framework
   - Authentification JWT
   - Documentation Swagger

## Performance et optimisation

### Requêtes optimisées
```python
User.objects.select_related('profile')  # Charger le profil en même temps
```

### Caching
```python
from django.views.decorators.cache import cache_page
@cache_page(60 * 5)  # Cache 5 minutes
def view(request):
    pass
```

### Pagination (pour futures listes)
```python
from django.core.paginator import Paginator
paginator = Paginator(queryset, 10)
page = paginator.get_page(1)
```

## Ressources et documentation

- [Documentation Django](https://docs.djangoproject.com/)
- [Django Security](https://docs.djangoproject.com/en/stable/topics/security/)
- [Django Authentication](https://docs.djangoproject.com/en/stable/topics/auth/)
- [Django Signals](https://docs.djangoproject.com/en/stable/topics/signals/)
- [Django Forms](https://docs.djangoproject.com/en/stable/topics/forms/)

---

Document créé en 2024 pour documenter l'architecture et la structure du projet d'authentification Django.
