# Application d'Authentification Django

Une application web simple et sécurisée pour la gestion de l'authentification utilisateur avec Django.

## Fonctionnalités

✅ **Inscription d'utilisateurs** - Créez un nouveau compte avec validation
✅ **Connexion sécurisée** - Authentifiez-vous avec votre nom d'utilisateur et mot de passe
✅ **Gestion de profil** - Accédez à vos informations personnelles
✅ **Déconnexion** - Terminez votre session en toute sécurité
✅ **Protection des mots de passe** - Hachage sécurisé avec Django
✅ **Interface moderne** - Design responsive avec gradient CSS

## Prérequis

- Python 3.8+
- pip (gestionnaire de paquets Python)

## Installation

### 1. Clonez ou téléchargez le projet

```bash
cd django_auth
```

### 2. Créez un environnement virtuel (recommandé)

**Sur Windows:**
```bash
python -m venv venv
venv\Scripts\activate
```

**Sur macOS/Linux:**
```bash
python3 -m venv venv
source venv/bin/activate
```

### 3. Installez les dépendances

```bash
pip install -r requirements.txt
```

### 4. Appliquez les migrations

```bash
python manage.py makemigrations
python manage.py migrate
```

### 5. Créez un utilisateur administrateur (optionnel)

```bash
python manage.py createsuperuser
```

### 6. Lancez le serveur de développement

```bash
python manage.py runserver
```

L'application sera accessible à `http://127.0.0.1:8000/`

## URLs disponibles

| URL | Description |
|-----|-------------|
| `/` | Page d'accueil |
| `/accounts/signup/` | Créer un nouveau compte |
| `/accounts/login/` | Se connecter |
| `/accounts/logout/` | Se déconnecter |
| `/accounts/profile/` | Voir son profil (authentification requise) |
| `/admin/` | Panneau d'administration Django |

## Structure du projet

```
django_auth/
├── config/                 # Configuration principale
│   ├── settings.py        # Paramètres Django
│   ├── urls.py            # URLs principales
│   ├── wsgi.py            # Configuration WSGI
│   └── __init__.py
├── accounts/              # Application d'authentification
│   ├── views.py           # Vues pour signup, login, logout
│   ├── urls.py            # URLs de l'app accounts
│   ├── models.py          # Modèles de base de données
│   ├── apps.py
│   └── __init__.py
├── templates/             # Templates HTML
│   ├── base.html          # Template de base
│   ├── home.html          # Page d'accueil
│   └── accounts/          # Templates spécifiques
│       ├── login.html     # Page de connexion
│       ├── signup.html    # Page d'inscription
│       └── profile.html   # Page de profil
├── manage.py              # Script de gestion Django
├── requirements.txt       # Dépendances Python
└── db.sqlite3            # Base de données SQLite (créée après migration)
```

## Validation des formulaires

### Inscription
- Tous les champs sont requis
- Le nom d'utilisateur doit être unique
- L'email doit être unique
- Les deux mots de passe doivent correspondre
- Le mot de passe doit contenir au minimum 8 caractères

### Connexion
- Le nom d'utilisateur et le mot de passe sont requis
- Les identifiants doivent être corrects

## Sécurité

- Les mots de passe sont hachés avec PBKDF2 (Django par défaut)
- Protection CSRF intégrée
- Sessions sécurisées
- Validation côté serveur des formulaires
- Protection contre les injections SQL

## Développement

### Créer des migrations après modification des modèles

```bash
python manage.py makemigrations
python manage.py migrate
```

### Accéder à la console Django

```bash
python manage.py shell
```

### Exécuter les tests (à implémenter)

```bash
python manage.py test
```

## Déploiement en production

⚠️ **Important:** Avant de déployer en production:

1. Changez la `SECRET_KEY` dans `config/settings.py`
2. Mettez `DEBUG = False`
3. Configurez `ALLOWED_HOSTS` avec vos domaines
4. Utilisez une base de données réelle (PostgreSQL, MySQL)
5. Configurez une solution de stockage de fichiers (AWS S3, etc.)
6. Activez HTTPS
7. Configurez les variables d'environnement

## Améliorations futures possibles

- Authentification par email
- Réinitialisation du mot de passe
- Authentification à deux facteurs (2FA)
- Authentification OAuth (Google, GitHub, etc.)
- Vérification d'email
- Gestion des rôles et permissions
- Tests unitaires et d'intégration

## Support et ressources

- [Documentation Django officielle](https://docs.djangoproject.com/)
- [Django Security Documentation](https://docs.djangoproject.com/en/stable/topics/security/)
- [Django Authentication System](https://docs.djangoproject.com/en/stable/topics/auth/)

## Licence

Ce projet est fourni à titre d'exemple éducatif.

---

Créé en 2024 pour démontrer un système d'authentification simple avec Django.
