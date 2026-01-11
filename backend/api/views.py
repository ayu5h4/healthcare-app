from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from allauth.socialaccount.providers.google.views import GoogleOAuth2Adapter
from allauth.socialaccount.providers.oauth2.client import OAuth2Client
from dj_rest_auth.registration.views import SocialLoginView
from rest_framework import viewsets
from .models import Patient, MedicalRecord
from .serializers import PatientSerializer, MedicalRecordSerializer
from .models import Appointment # <--- Update Import
from .serializers import AppointmentSerializer # <--- Update Import

# 1. Handles the Google Login Handshake
class GoogleLogin(SocialLoginView):
    adapter_class = GoogleOAuth2Adapter
    # This must match the callback URL in your Google Cloud Console exactly
    callback_url = "http://localhost:3000"
    client_class = OAuth2Client

# 2. Handles the "Submit Vitals" button
class VitalsView(APIView):
    # Only allow logged-in users to access this
    permission_classes = [IsAuthenticated]

    def post(self, request):
        # In a real app, you would save 'request.data' to the database here
        print("Received Vitals:", request.data)
        
        # Return a success message to the frontend
        return Response({"status": "success", "message": "Vitals received securely!"})
# Handles /api/patients/
class PatientViewSet(viewsets.ModelViewSet):
    serializer_class = PatientSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        # Only show patients belonging to the logged-in doctor
        return Patient.objects.filter(doctor=self.request.user)

    def perform_create(self, serializer):
        # Automatically assign the logged-in doctor as the owner
        serializer.save(doctor=self.request.user)

# Handles /api/history/
class MedicalRecordViewSet(viewsets.ModelViewSet):
    serializer_class = MedicalRecordSerializer
    permission_classes = [IsAuthenticated]
    queryset = MedicalRecord.objects.all()

# PraxiaOne/backend/api/views.py

class PatientViewSet(viewsets.ModelViewSet):
    serializer_class = PatientSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        # CHANGE THIS LINE: Return ALL patients instead of filtering by doctor
        return Patient.objects.all()

    def perform_create(self, serializer):
        serializer.save(doctor=self.request.user)
class VitalsView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        # 1. Get the first patient in the database (for testing purposes)
        # In a real app, you'd match the patient based on the logged-in user
        patient = Patient.objects.first()
        
        if not patient:
            return Response({"status": "error", "message": "No patients found. Create one in Admin first!"}, status=400)

        # 2. Create a Medical Record
        record = MedicalRecord.objects.create(
            patient=patient,
            report_type="Vitals Sync",
            details=f"Heart Rate: {request.data.get('heart_rate')} BPM, BP: {request.data.get('bp')}"
        )

        return Response({"status": "success", "message": "Vitals saved to Medical History!"})
# --- AI PREDICTION ENGINE ---
class PredictRiskView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        # 1. Extract Data
        data = request.data
        age = int(data.get('age', 30))
        heart_rate = int(data.get('heart_rate', 70))
        bp_systolic = int(data.get('bp_systolic', 120))

        # 2. AI Logic (Simplified Risk Model)
        # In a real app, this would be: prediction = model.predict([[age, hr, bp]])
        risk_score = 0
        reasons = []

        if heart_rate > 100 or heart_rate < 50:
            risk_score += 30
            reasons.append("Abnormal Heart Rate")
        
        if bp_systolic > 140:
            risk_score += 40
            reasons.append("High Blood Pressure (Hypertension)")
            
        if age > 60:
            risk_score += 10

        # 3. Determine Category
        if risk_score > 50:
            category = "High Risk"
            recommendation = "Immediate medical consultation required."
        elif risk_score > 20:
            category = "Moderate Risk"
            recommendation = "Monitor vitals daily."
        else:
            category = "Low Risk"
            recommendation = "Patient is stable."

        # 4. Return AI Analysis
        return Response({
            "risk_score": risk_score,
            "category": category,
            "reasons": reasons,
            "recommendation": recommendation
        })


class AppointmentViewSet(viewsets.ModelViewSet):
    serializer_class = AppointmentSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Appointment.objects.filter(doctor=self.request.user).order_by('date_time')

    def perform_create(self, serializer):
        serializer.save(doctor=self.request.user)