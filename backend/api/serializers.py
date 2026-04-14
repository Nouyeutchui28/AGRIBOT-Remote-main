from rest_framework import serializers
from .models import SensorReading


class SensorReadingSerializer(serializers.ModelSerializer):
    class Meta:
        model = SensorReading
        fields = ['id', 'node_id', 'temperature', 'humidity', 'soil_moisture', 'ph_level', 'timestamp']
        read_only_fields = ['id', 'timestamp']
