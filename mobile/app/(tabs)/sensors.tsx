import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { sensorsStyles } from '@/styles/sensors.styles';

type SensorIconName = 'thermometer' | 'water-percent' | 'video' | 'flask' | 'map-marker' | 'water-opacity';

interface SensorData {
  id?: number;
  node_id: string;
  temperature: number;
  humidity: number;
  soil_moisture: number;
  ph_level: number;
  timestamp?: string;
}

interface DisplaySensor {
  id: number;
  name: string;
  icon: SensorIconName;
  status: string;
  value: string;
  enabled: boolean;
  iconColor: string;
  nodeId: string;
}

const API_URL = 'http://localhost:8000/api';

export default function SensorsScreen() {
  const [sensors, setSensors] = useState<DisplaySensor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sensorDataMap, setSensorDataMap] = useState<Map<string, SensorData>>(new Map());
  const [lastUpdate, setLastUpdate] = useState<string>('');

  // Fetch sensor data from API
  useEffect(() => {
    const fetchSensorData = async () => {
      try {
        setLoading(true);
        const response = await fetch(`${API_URL}/sensor-data/latest/`);
        
        if (!response.ok) {
          throw new Error(`API error: ${response.status}`);
        }

        const data: SensorData[] = await response.json();
        
        // Get only the latest reading per node (deduplicate)
        const nodeMap = new Map<string, SensorData>();
        data.forEach(reading => {
          if (!nodeMap.has(reading.node_id) || 
              new Date(reading.timestamp || '') > new Date(nodeMap.get(reading.node_id)?.timestamp || '')) {
            nodeMap.set(reading.node_id, reading);
          }
        });
        setSensorDataMap(nodeMap);

        // Create one card per node with all sensor data
        const sensorsList: DisplaySensor[] = [];
        let id = 1;

        nodeMap.forEach((reading) => {
          sensorsList.push({
            id: id++,
            name: `${reading.node_id}`,
            icon: 'thermometer',
            status: `Live • ${new Date(reading.timestamp || '').toLocaleTimeString()}`,
            value: `${reading.temperature.toFixed(1)}°C | ${reading.humidity.toFixed(1)}% | ${reading.soil_moisture.toFixed(1)}% | pH ${reading.ph_level.toFixed(2)}`,
            enabled: true,
            iconColor: '#4A9AFF',
            nodeId: reading.node_id,
          });
        });

        setSensors(sensorsList);
        setLastUpdate(new Date().toLocaleTimeString());
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch sensor data');
        console.error('Sensor fetch error:', err);
        
        // Show fallback UI with empty state
        setSensors([
          {
            id: 1,
            name: 'Sensor Connection Error',
            icon: 'thermometer',
            status: 'No data available',
            value: '--',
            enabled: false,
            iconColor: '#999999',
            nodeId: '',
          },
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchSensorData();

    // Refresh every 5 seconds for real-time updates
    const interval = setInterval(fetchSensorData, 5000);
    return () => clearInterval(interval);
  }, []);

  const toggleSensor = (id: number) => {
    setSensors(sensors.map(s =>
      s.id === id ? { ...s, enabled: !s.enabled } : s
    ));
  };

  return (
    <SafeAreaView style={sensorsStyles.safe}>
      <ScrollView
        style={sensorsStyles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={sensorsStyles.headerSection}>
          <Text style={sensorsStyles.diagnosticLabel}>
            DIAGNOSTIC SHELL V4.2
          </Text>
          <Text style={sensorsStyles.pageTitle}>Sensors</Text>
          <View style={sensorsStyles.titleUnderline} />
          {error && (
            <Text style={{ color: '#FF6B6B', marginTop: 8, fontSize: 12 }}>
              ⚠ {error}
            </Text>
          )}
        </View>

        {/* Loading State */}
        {loading && (
          <View style={{ alignItems: 'center', marginVertical: 40 }}>
            <ActivityIndicator size="large" color="#4A9AFF" />
            <Text style={{ color: '#666', marginTop: 12 }}>Connecting to sensors...</Text>
          </View>
        )}

        {/* Sensors Grid */}
        {!loading && (
          <View style={sensorsStyles.sensorsGrid}>
            {sensors.map(sensor => (
              <View key={sensor.id} style={sensorsStyles.sensorCard}>
                {/* Icon */}
                <View
                  style={[
                    sensorsStyles.sensorIconContainer,
                    { backgroundColor: sensor.iconColor + '20' },
                  ]}
                >
                  <MaterialCommunityIcons
                    name={sensor.icon}
                    size={28}
                    color={sensor.enabled ? sensor.iconColor : '#6C7473'}
                  />
                </View>

                {/* Content */}
                <View style={sensorsStyles.sensorContent}>
                  <Text style={sensorsStyles.sensorName}>{sensor.name}</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Text
                      style={[
                        sensorsStyles.sensorStatus,
                        sensor.enabled && sensorsStyles.sensorStatusActive,
                      ]}
                    >
                      {'• ' + sensor.status}
                    </Text>
                    {sensor.value && (
                      <Text style={sensorsStyles.sensorValue}>
                        {sensor.value}
                      </Text>
                    )}
                  </View>
                </View>

                {/* Toggle Switch */}
                <Pressable
                  style={[
                    sensorsStyles.sensorToggle,
                    sensor.enabled
                      ? sensorsStyles.toggleOn
                      : sensorsStyles.toggleOff,
                  ]}
                  onPress={() => toggleSensor(sensor.id)}
                >
                  <View
                    style={[
                      sensorsStyles.toggleCircle,
                      sensor.enabled
                        ? sensorsStyles.toggleCircleRight
                        : sensorsStyles.toggleCircleLeft,
                    ]}
                  />
                </Pressable>
              </View>
            ))}
          </View>
        )}

        {/* Add New Sensor Button */}
        <Pressable style={sensorsStyles.addSensorButton}>
          <MaterialCommunityIcons
            name="plus-circle"
            size={20}
            color="#070A0A"
          />
          <Text style={sensorsStyles.addSensorText}>Add New Sensor</Text>
        </Pressable>

        {/* Stats Footer */}
        <View style={sensorsStyles.statsSection}>
          <View style={sensorsStyles.statCard}>
            <Text style={sensorsStyles.statLabel}>CONNECTED NODES</Text>
            <Text style={sensorsStyles.statValue}>{sensorDataMap.size}</Text>
          </View>
          <View style={sensorsStyles.statCard}>
            <Text style={sensorsStyles.statLabel}>LAST UPDATE</Text>
            <Text style={sensorsStyles.statValue}>{lastUpdate || '--:--'}</Text>
          </View>
        </View>

        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

