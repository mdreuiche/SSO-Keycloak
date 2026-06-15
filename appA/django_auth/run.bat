@echo off
REM Script de démarrage rapide pour l'application Django

echo ========================================
echo Application d'Authentification Django
echo ========================================

REM Vérifier si l'environnement virtuel existe
if not exist "venv" (
    echo Création de l'environnement virtuel...
    python -m venv venv
)

REM Activer l'environnement virtuel
echo Activation de l'environnement virtuel...
call venv\Scripts\activate.bat

REM Installer les dépendances
echo Installation des dépendances...
pip install -r requirements.txt --quiet

REM Appliquer les migrations
echo Application des migrations...
python manage.py migrate --noinput

REM Créer un superuser si nécessaire
echo.
echo Configuration de l'application terminée!
echo.
echo Démarrage du serveur de développement...
echo L'application sera disponible à: http://127.0.0.1:8000/
echo.
python manage.py runserver
