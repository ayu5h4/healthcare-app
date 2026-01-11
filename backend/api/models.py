from django.db import models
from django.contrib.auth.models import User

class Patient(models.Model):
    # Link patient to a specific doctor (User)
    doctor = models.ForeignKey(User, on_delete=models.CASCADE)
    name = models.CharField(max_length=255)
    age = models.IntegerField()
    gender = models.CharField(max_length=10, choices=[('Male', 'Male'), ('Female', 'Female')])
    condition = models.CharField(max_length=255, help_text="Primary diagnosis (e.g., Hypertension)")
    status = models.CharField(max_length=50, choices=[('Stable', 'Stable'), ('Critical', 'Critical'), ('Recovering', 'Recovering')], default='Stable')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name

class MedicalRecord(models.Model):
    patient = models.ForeignKey(Patient, related_name='records', on_delete=models.CASCADE)
    date = models.DateField(auto_now_add=True)
    report_type = models.CharField(max_length=100) # e.g., "Blood Test", "X-Ray"
    details = models.TextField() # e.g., "Hemoglobin: 12.5 g/dL"
    
    def __str__(self):
        return f"{self.report_type} for {self.patient.name}"
class Appointment(models.Model):
    patient = models.ForeignKey(Patient, on_delete=models.CASCADE)
    doctor = models.ForeignKey(User, on_delete=models.CASCADE)
    date_time = models.DateTimeField()
    reason = models.TextField()
    status = models.CharField(max_length=20, choices=[
        ('Scheduled', 'Scheduled'), 
        ('Completed', 'Completed'), 
        ('Cancelled', 'Cancelled')
    ], default='Scheduled')

    def __str__(self):
        return f"{self.patient.name} - {self.date_time}"