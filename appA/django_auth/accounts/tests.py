from django.test import TestCase, Client
from django.contrib.auth.models import User
from django.urls import reverse


class SignupTestCase(TestCase):
    """Tests pour la page d'inscription."""
    
    def setUp(self):
        self.client = Client()
        self.signup_url = reverse('signup')
    
    def test_signup_page_loads(self):
        """Test que la page d'inscription se charge correctement."""
        response = self.client.get(self.signup_url)
        self.assertEqual(response.status_code, 200)
        self.assertTemplateUsed(response, 'accounts/signup.html')
    
    def test_create_user_success(self):
        """Test la création réussie d'un utilisateur."""
        response = self.client.post(self.signup_url, {
            'username': 'testuser',
            'email': 'test@example.com',
            'password1': 'testpass123',
            'password2': 'testpass123',
        })
        
        self.assertEqual(response.status_code, 302)  # Redirection après succès
        self.assertTrue(User.objects.filter(username='testuser').exists())
    
    def test_signup_with_mismatched_passwords(self):
        """Test l'inscription avec des mots de passe non concordants."""
        response = self.client.post(self.signup_url, {
            'username': 'testuser',
            'email': 'test@example.com',
            'password1': 'testpass123',
            'password2': 'differentpass',
        })
        
        self.assertEqual(response.status_code, 200)
        self.assertFalse(User.objects.filter(username='testuser').exists())
    
    def test_signup_with_short_password(self):
        """Test l'inscription avec un mot de passe trop court."""
        response = self.client.post(self.signup_url, {
            'username': 'testuser',
            'email': 'test@example.com',
            'password1': 'pass',
            'password2': 'pass',
        })
        
        self.assertEqual(response.status_code, 200)
        self.assertFalse(User.objects.filter(username='testuser').exists())
    
    def test_signup_with_existing_username(self):
        """Test l'inscription avec un nom d'utilisateur déjà existant."""
        User.objects.create_user('testuser', 'test@example.com', 'pass123')
        
        response = self.client.post(self.signup_url, {
            'username': 'testuser',
            'email': 'newtest@example.com',
            'password1': 'testpass123',
            'password2': 'testpass123',
        })
        
        self.assertEqual(response.status_code, 200)
        self.assertEqual(User.objects.filter(username='testuser').count(), 1)


class LoginTestCase(TestCase):
    """Tests pour la page de connexion."""
    
    def setUp(self):
        self.client = Client()
        self.login_url = reverse('login')
        self.user = User.objects.create_user(
            'testuser',
            'test@example.com',
            'testpass123'
        )
    
    def test_login_page_loads(self):
        """Test que la page de connexion se charge correctement."""
        response = self.client.get(self.login_url)
        self.assertEqual(response.status_code, 200)
        self.assertTemplateUsed(response, 'accounts/login.html')
    
    def test_login_success(self):
        """Test la connexion réussie."""
        response = self.client.post(self.login_url, {
            'username': 'testuser',
            'password': 'testpass123',
        })
        
        self.assertEqual(response.status_code, 302)  # Redirection après succès
        self.assertTrue(response.wsgi_request.user.is_authenticated)
    
    def test_login_with_wrong_password(self):
        """Test la connexion avec un mauvais mot de passe."""
        response = self.client.post(self.login_url, {
            'username': 'testuser',
            'password': 'wrongpass',
        })
        
        self.assertEqual(response.status_code, 200)
        self.assertFalse(response.wsgi_request.user.is_authenticated)


class ProfileTestCase(TestCase):
    """Tests pour la page de profil."""
    
    def setUp(self):
        self.client = Client()
        self.user = User.objects.create_user(
            'testuser',
            'test@example.com',
            'testpass123'
        )
        self.profile_url = reverse('profile')
    
    def test_profile_requires_login(self):
        """Test que la page de profil nécessite une authentification."""
        response = self.client.get(self.profile_url)
        self.assertEqual(response.status_code, 302)  # Redirection vers login
    
    def test_profile_page_loads(self):
        """Test que la page de profil se charge pour un utilisateur connecté."""
        self.client.login(username='testuser', password='testpass123')
        response = self.client.get(self.profile_url)
        self.assertEqual(response.status_code, 200)
        self.assertTemplateUsed(response, 'accounts/profile.html')
