import os
from pathlib import Path
from datetime import timedelta
from dotenv import load_dotenv  # Requires: pip install python-dotenv

# 1. Load Environment Variables
load_dotenv()

# Build paths inside the project like this: BASE_DIR / 'subdir'.
BASE_DIR = Path(__file__).resolve().parent.parent

# 2. Security Settings
# Fetches from .env, falls back to insecure key for dev if missing
SECRET_KEY = os.getenv('SECRET_KEY', 'django-insecure-dev-key-change-in-prod')

# DEBUG must be True for development
DEBUG = True

ALLOWED_HOSTS = ['*']  # Allow all hosts for local development

# 3. Application Definition
INSTALLED_APPS = [
    # Default Django Apps
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    'django.contrib.sites',
    'corsheaders',  # Required by allauth

    # Third-Party Apps
    'rest_framework',
    'rest_framework.authtoken',
    'dj_rest_auth',
    'dj_rest_auth.registration',
    'allauth',
    'allauth.account',
    'allauth.socialaccount',
    'allauth.socialaccount.providers.google',
    'rest_framework_simplejwt',

    # Local Apps
    'api',
]

MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware',
    'django.middleware.security.SecurityMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
    # Account middleware required by allauth
    'allauth.account.middleware.AccountMiddleware',
]

ROOT_URLCONF = 'api.urls'
TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.debug',
                'django.template.context_processors.request', # Required by allauth
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

WSGI_APPLICATION = 'wsgi.application'
# 4. Database Configuration (Updated for Port 3307 & 'sample' user)
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.mysql',
        'NAME': 'praxiaone',      # Matches your Docker command
        'USER': 'sample',         # Matches your Docker command
        'PASSWORD': 'root',       # Matches your Docker command
        'HOST': '127.0.0.1',
        'PORT': '3307',           # Updated to match your Docker port
    }
}

# 5. Password Validation
AUTH_PASSWORD_VALIDATORS = [
    {
        'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator',
    },
]

# 6. Internationalization
LANGUAGE_CODE = 'en-us'
TIME_ZONE = 'UTC'
USE_I18N = True
USE_TZ = True

# 7. Static Files
STATIC_URL = 'static/'

# 8. Django REST Framework Configuration
# PraxiaOne/backend/settings.py

REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": (
        # Allow Standard Tokens (matches what your login is producing)
        "rest_framework.authentication.TokenAuthentication",
        # Keep JWT just in case, but TokenAuth will now handle the keys
        "rest_framework_simplejwt.authentication.JWTAuthentication",
    ),
}

# 9. JWT Configuration
SIMPLE_JWT = {
    "ACCESS_TOKEN_LIFETIME": timedelta(minutes=30),
    "REFRESH_TOKEN_LIFETIME": timedelta(days=1),
}

# 10. Authentication & Social Login Config
SITE_ID = 1

AUTHENTICATION_BACKENDS = [
    'django.contrib.auth.backends.ModelBackend',
    'allauth.account.auth_backends.AuthenticationBackend',
]

# Google OAuth Provider Settings
SOCIALACCOUNT_PROVIDERS = {
    "google": {
        "SCOPE": ["profile", "email"],
        "AUTH_PARAMS": {"access_type": "online"},
    }
}

# AllAuth Configuration
# AllAuth Configuration (Updated for v1.0+)
ACCOUNT_EMAIL_VERIFICATION = "none"
# Replaces ACCOUNT_AUTHENTICATION_METHOD
ACCOUNT_LOGIN_METHODS = {'username'} 
# Replaces ACCOUNT_EMAIL_REQUIRED
ACCOUNT_SIGNUP_FIELDS = ['email', 'username', 'password1']  

# 11. AI Configuration (Gemini)
# Loads from .env (GOOGLE_API_KEY)
os.environ["GOOGLE_API_KEY"] = os.getenv('GOOGLE_API_KEY', '')

# Default primary key field type
DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'
# CORS Configuration
CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]
CORS_ALLOW_CREDENTIALS = True
# --- JWT CONFIGURATION (Add this to the bottom) ---

# 1. Force dj-rest-auth to use JWTs instead of basic tokens
REST_USE_JWT = True

# 2. Force the token to be sent in the JSON Body (not just cookies)
# This ensures Next.js can read it easily.
JWT_AUTH_COOKIE = None
JWT_AUTH_REFRESH_COOKIE = None