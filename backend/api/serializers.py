from rest_framework import serializers
from .models import Patient, MedicalRecord

class MedicalRecordSerializer(serializers.ModelSerializer):
    class Meta:
        model = MedicalRecord
        fields = '__all__'

class PatientSerializer(serializers.ModelSerializer):
    # Include records so we can see history nested inside patient data
    records = MedicalRecordSerializer(many=True, read_only=True)

    class Meta:
        model = Patient
        fields = '__all__'
        read_only_fields = ['doctor'] # Doctor is set automatically
from .models import Appointment # <--- Update Import

class AppointmentSerializer(serializers.ModelSerializer):
    patient_name = serializers.ReadOnlyField(source='patient.name') # Send name to frontend

    class Meta:
        model = Appointment
        fields = '__all__'
        read_only_fields = ['doctor']