import { View, Text } from 'react-native';

export default function RemoteScreen() {
  return (
    <View style={{ flex: 1, backgroundColor: '#151718', justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ color: '#70F57D', fontSize: 24, fontWeight: 'bold' }}>
        Remote Control
      </Text>
      <Text style={{ color: '#FFFFFF', fontSize: 14, marginTop: 10 }}>
        Coming soon
      </Text>
    </View>
  );
}
