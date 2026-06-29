"""
Script pour créer des données de test dans la base de données.
Exécutez: python manage.py shell < create_test_data.py
"""

from django.contrib.auth.models import User

# Données de test
test_users = [
    {
        'username': 'alice',
        'email': 'alice@example.com',
        'password': 'SecurePass123',
        'first_name': 'Alice',
        'last_name': 'Johnson',
    },
    {
        'username': 'bob',
        'email': 'bob@example.com',
        'password': 'SecurePass456',
        'first_name': 'Bob',
        'last_name': 'Smith',
    },
    {
        'username': 'charlie',
        'email': 'charlie@example.com',
        'password': 'SecurePass789',
        'first_name': 'Charlie',
        'last_name': 'Brown',
    },
]

# Créer les utilisateurs
for user_data in test_users:
    if not User.objects.filter(username=user_data['username']).exists():
        user = User.objects.create_user(
            username=user_data['username'],
            email=user_data['email'],
            password=user_data['password'],
            first_name=user_data['first_name'],
            last_name=user_data['last_name'],
        )
        print(f"✓ Utilisateur '{user.username}' créé avec succès")
    else:
        print(f"✗ L'utilisateur '{user_data['username']}' existe déjà")

print("\nTous les utilisateurs de test ont été créés!")
print("\nIdentifiants de test disponibles:")
for user_data in test_users:
    print(f"  - Username: {user_data['username']}, Password: {user_data['password']}")
