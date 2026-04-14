from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework import viewsets, status
from django.utils import timezone
from django.db.models import Max
from datetime import timedelta
from .models import SensorReading
from .serializers import SensorReadingSerializer


@api_view(['GET'])
@permission_classes([AllowAny])
def health(request):
	return Response({'status': 'ok', 'service': 'agribot-backend'})


class SensorReadingViewSet(viewsets.ModelViewSet):
	"""API endpoints for sensor readings"""
	queryset = SensorReading.objects.all()
	serializer_class = SensorReadingSerializer
	permission_classes = [AllowAny]


@api_view(['GET'])
@permission_classes([AllowAny])
def sensor_latest(request):
	"""Get the latest sensor reading from each node"""
	# Get the latest timestamp for each node using annotate
	latest_per_node = SensorReading.objects.values('node_id').annotate(max_timestamp=Max('timestamp'))
	
	readings = []
	for node_data in latest_per_node:
		node_id = node_data['node_id']
		timestamp = node_data['max_timestamp']
		latest = SensorReading.objects.get(node_id=node_id, timestamp=timestamp)
		readings.append(SensorReadingSerializer(latest).data)
	
	return Response(readings)


@api_view(['GET'])
@permission_classes([AllowAny])
def sensor_history(request):
	"""Get sensor history, optionally filtered by node_id and hours"""
	node_id = request.query_params.get('node_id')
	hours = int(request.query_params.get('hours', 24))
	
	cutoff = timezone.now() - timedelta(hours=hours)
	
	if node_id:
		readings = SensorReading.objects.filter(node_id=node_id, timestamp__gte=cutoff)
	else:
		readings = SensorReading.objects.filter(timestamp__gte=cutoff)
	
	serializer = SensorReadingSerializer(readings, many=True)
	return Response(serializer.data)


@api_view(['POST'])
@permission_classes([AllowAny])
def sensor_ingest(request):
	"""Ingest sensor data from ESP32 or other IoT devices"""
	serializer = SensorReadingSerializer(data=request.data)
	if serializer.is_valid():
		serializer.save()
		return Response(serializer.data, status=status.HTTP_201_CREATED)
	return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
