# Guide de démarrage rapide

## Exécution rapide

### Windows
```bash
run.bat
```

### macOS / Linux
```bash
chmod +x run.sh
./run.sh
```

## Installation manuelle

### 1. Créez un environnement virtuel

**Windows:**
```bash
python -m venv venv
venv\Scripts\activate
```

**macOS/Linux:**
```bash
python3 -m venv venv
source venv/bin/activate
```

### 2. Installez les dépendances

```bash
pip install -r requirements.txt
```

### 3. Appliquez les migrations

```bash
python manage.py migrate
```

### 4. Lancez le serveur

```bash
python manage.py runserver
```

L'application sera disponible à: **http://127.0.0.1:8000/**

## Identifiants de test

Après avoir exécuté les migrations, vous pouvez créer un compte via la page d'inscription ou créer un superuser:

```bash
python manage.py createsuperuser
```

## Exécuter les tests

```bash
python manage.py test accounts
```

Pour voir les détails des tests:
```bash
python manage.py test accounts -v 2
```

## Fonctionnalités principales

| Action | URL |
|--------|-----|
| Accueil | http://127.0.0.1:8000/ |
| Inscription | http://127.0.0.1:8000/accounts/signup/ |
| Connexion | http://127.0.0.1:8000/accounts/login/ |
| Profil | http://127.0.0.1:8000/accounts/profile/ |
| Admin Django | http://127.0.0.1:8000/admin/ |

## Arrêter le serveur

Appuyez sur **Ctrl+C** dans le terminal.

## Désactiver l'environnement virtuel

```bash
deactivate
```

---

Pour plus d'informations, consultez le [README.md](README.md).
