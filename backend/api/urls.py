from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from rest_framework.routers import DefaultRouter

from .views import health, SensorReadingViewSet, sensor_latest, sensor_history, sensor_ingest

router = DefaultRouter()
router.register(r'sensor-data', SensorReadingViewSet)

urlpatterns = [
    path('health/', health, name='health'),
    path('auth/token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('auth/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('sensor-data/latest/', sensor_latest, name='sensor_latest'),
    path('sensor-data/history/', sensor_history, name='sensor_history'),
    path('sensor-data/ingest/', sensor_ingest, name='sensor_ingest'),
] + router.urls
