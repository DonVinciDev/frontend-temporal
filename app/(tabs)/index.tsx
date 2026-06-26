import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { prediosApi } from '../../src/api/predios';
import { useAuth } from '../../src/context/auth';

interface Predio {
  id: number;
  nombre_predio: string;
  nombre: string;
  apellidos: string;
  sup_cultivable: number;
  status: boolean;
  latitude: number;
  longitude: number;
  owner_nombre?: string;
  [key: string]: any;
}

export default function PrediosScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [predios, setPredios] = useState<Predio[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cargarPredios = useCallback(async () => {
    try {
      const { data } = await prediosApi.list();
      if (data.status === 'ok') {
        // Aplana la estructura agrupada: { id, nombre, predios: [...] }
        const allPredios: Predio[] = (data.content || []).flatMap((grupo: any) => {
          if (grupo.predios && Array.isArray(grupo.predios)) {
            return grupo.predios.map((p: any) => ({ ...p, owner_nombre: grupo.nombre }));
          }
          // Si la estructura ya es plana
          return [grupo];
        });
        setPredios(allPredios);
        setError(null);
      } else {
        setError(data.message || 'Error desconocido');
      }
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    cargarPredios();
  }, [cargarPredios]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  // Solo mostrar info del dueño si hay más de un asesor
  const showOwner = new Set(predios.map((p) => p.owner_nombre)).size > 1;

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Predios ({predios.length})</Text>
      {error && <Text style={styles.error}>{error}</Text>}
      <FlatList
        data={predios}
        keyExtractor={(item) => String(item.id)}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              cargarPredios();
            }}
          />
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => {
              console.log('🔍 Click en predio, id:', item.id);
              router.push(`/predio/${item.id}` as any);
            }}
          >
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>{item.nombre_predio || 'Sin nombre'}</Text>
              <Text style={styles.statusBadge}>
                {item.status ? '🟢' : '🟡'}
              </Text>
            </View>
            <Text style={styles.cardSubtitle}>
              {item.nombre} {item.apellidos}
            </Text>
            <View style={styles.cardRow}>
              <Text style={styles.cardLabel}>Superficie:</Text>
              <Text>{item.sup_cultivable ?? 0} ha</Text>
            </View>
            {showOwner && item.owner_nombre && (
              <View style={styles.cardRow}>
                <Text style={styles.cardLabel}>Asesor:</Text>
                <Text>{item.owner_nombre}</Text>
              </View>
            )}
          </TouchableOpacity>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No hay predios</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#f5f5f5' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { fontSize: 20, fontWeight: '600', marginBottom: 12 },
  card: { backgroundColor: '#fff', padding: 14, borderRadius: 8, marginBottom: 8 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { fontSize: 16, fontWeight: '600', flex: 1 },
  statusBadge: { fontSize: 14 },
  cardSubtitle: { color: '#666', marginBottom: 8 },
  cardRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 2 },
  cardLabel: { color: '#666' },
  error: { color: 'red', marginBottom: 8 },
  empty: { textAlign: 'center', color: '#999', marginTop: 40 },
});