from django.contrib import admin
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    GoogleLogin, 
    VitalsView, 
    PatientViewSet, 
    MedicalRecordViewSet, 
    PredictRiskView, 
    AppointmentViewSet
)

# 1. INITIALIZE THE ROUTER (This was missing!)
router = DefaultRouter()

# 2. Register all your ViewSets
router.register(r'patients', PatientViewSet, basename='patient')
router.register(r'history', MedicalRecordViewSet, basename='history')
router.register(r'appointments', AppointmentViewSet, basename='appointment')

# 3. Define URL Patterns
urlpatterns = [
    # Admin & Auth
    path('admin/', admin.site.urls),
    path('auth/google/', GoogleLogin.as_view(), name='google_login'),
    path('auth/', include('dj_rest_auth.urls')),
    path('auth/registration/', include('dj_rest_auth.registration.urls')),

    # Custom Endpoints (that don't use the router)
    path('vitals/', VitalsView.as_view(), name='vitals'),
    path('predict/', PredictRiskView.as_view(), name='predict'),

    # Router URLs (Must be last)
    path('', include(router.urls)), 
]