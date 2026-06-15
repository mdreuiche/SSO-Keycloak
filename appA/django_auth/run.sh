#!/bin/bash

echo "========================================"
echo "Application d'Authentification Django"
echo "========================================"

# Vérifier si l'environnement virtuel existe
if [ ! -d "venv" ]; then
    echo "Création de l'environnement virtuel..."
    python3 -m venv venv
fi

# Activer l'environnement virtuel
echo "Activation de l'environnement virtuel..."
source venv/bin/activate

# Installer les dépendances
echo "Installation des dépendances..."
pip install -r requirements.txt --quiet

# Appliquer les migrations
echo "Application des migrations..."
python manage.py migrate --noinput

# Créer un superuser si nécessaire
echo ""
echo "Configuration de l'application terminée!"
echo ""
echo "Démarrage du serveur de développement..."
echo "L'application sera disponible à: http://127.0.0.1:8000/"
echo ""
python manage.py runserver
