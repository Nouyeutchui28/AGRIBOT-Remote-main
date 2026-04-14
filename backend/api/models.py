from django.db import models

class SensorReading(models.Model):
    """IoT sensor reading from agricultural monitoring nodes"""
    node_id = models.CharField(max_length=50)  # e.g., AG-01-DELTA
    temperature = models.FloatField()  # Celsius
    humidity = models.FloatField()  # Percentage
    soil_moisture = models.FloatField()  # Percentage
    ph_level = models.FloatField()  # pH value
    timestamp = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-timestamp']
        indexes = [
            models.Index(fields=['node_id', '-timestamp']),
        ]
    
    def __str__(self):
        return f"{self.node_id} @ {self.timestamp.strftime('%Y-%m-%d %H:%M:%S')}"
