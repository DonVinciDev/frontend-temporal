import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { prediosApi } from '../../src/api/predios';

export default function MapaScreen() {
  const { focusId } = useLocalSearchParams<{ focusId?: string }>();
  const [predios, setPredios] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarPredios();
  }, []);

  async function cargarPredios() {
    try {
      const { data } = await prediosApi.list();
      if (data.status === 'ok') {
        const allPredios = (data.content || []).flatMap((grupo: any) =>
          grupo.predios ? grupo.predios : [grupo],
        );
        const conCoords = allPredios.filter((p: any) => p.latitude && p.longitude);
        setPredios(conCoords);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  // Si viene focusId, centrar el mapa en ese predio con zoom cercano
  const predioFocus = focusId ? predios.find((p) => String(p.id) === focusId) : null;

  const initialRegion = predioFocus
    ? {
        latitude: predioFocus.latitude,
        longitude: predioFocus.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      }
    : predios.length > 0
    ? {
        latitude: predios[0].latitude,
        longitude: predios[0].longitude,
        latitudeDelta: 5,
        longitudeDelta: 5,
      }
    : {
        latitude: 23.6345,
        longitude: -102.5528,
        latitudeDelta: 15,
        longitudeDelta: 15,
      };

  return (
    <View style={styles.container}>
      <MapView style={styles.map} initialRegion={initialRegion}>
        {predios.map((predio) => (
          <Marker
            key={predio.id}
            coordinate={{ latitude: predio.latitude, longitude: predio.longitude }}
            title={predio.nombre_predio}
            description={`${predio.nombre} ${predio.apellidos} - ${predio.sup_cultivable ?? 0} ha`}
            pinColor={
              String(predio.id) === focusId ? 'red' : predio.status ? 'green' : 'orange'
            }
          />
        ))}
      </MapView>
      <View style={styles.badge}>
        <Text style={styles.badgeText}>
          {predioFocus ? predioFocus.nombre_predio : `${predios.length} predios`}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  map: { flex: 1 },
  badge: {
    position: 'absolute',
    top: 50,
    right: 16,
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  badgeText: { color: '#fff', fontWeight: '600' },
});