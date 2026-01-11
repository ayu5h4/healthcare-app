import os
from django.core.wsgi import get_wsgi_application

# Point to the 'settings.py' file in this same directory
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'settings')

application = get_wsgi_application()