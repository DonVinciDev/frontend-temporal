import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { prediosApi } from '../../src/api/predios';




export default function PredioDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  console.log('🎯 Pantalla detalle cargada, id:', id);
  const router = useRouter();
  const [predio, setPredio] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarPredio();
  }, [id]);
  

  async function cargarPredio() {
    try {
      const { data } = await prediosApi.list();
      if (data.status === 'ok') {
        const allPredios = (data.content || []).flatMap((grupo: any) =>
          grupo.predios ? grupo.predios : [grupo],
        );
        const encontrado = allPredios.find((p: any) => String(p.id) === String(id));
        setPredio(encontrado || null);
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

  if (!predio) {
    return (
      <View style={styles.center}>
        <Text>Predio no encontrado</Text>
      </View>
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: predio.nombre_predio || 'Predio' }} />
      <ScrollView style={styles.container}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Predio</Text>
          <Row label="Nombre" value={predio.nombre_predio} />
          <Row label="Status" value={predio.status ? 'Cliente' : 'Prospecto'} />
          <Row label="Superficie" value={`${predio.sup_cultivable ?? 0} ha`} />
          <Row label="Temporada" value={String(predio.temporada ?? '-')} />
          <Row label="Estado punto" value={predio.status_pto ?? '-'} />
          <Row label="Confirmado" value={predio.confirmed ? 'Sí' : 'No'} />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Agricultor</Text>
          <Row label="Nombre" value={`${predio.nombre ?? ''} ${predio.apellidos ?? ''}`} />
          <Row label="Teléfono" value={predio.telefono ?? '-'} />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Ubicación</Text>
          <Row label="Latitud" value={String(predio.latitude ?? '-')} />
          <Row label="Longitud" value={String(predio.longitude ?? '-')} />
        </View>

        {predio.points?.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Último Point</Text>
            <Row label="Programa" value={predio.points[0].programa ?? '-'} />
            <Row label="Híbrido" value={predio.points[0].hibrido ?? '-'} />
            <Row label="Siembra" value={formatDate(predio.points[0].fecha_siembra)} />
            <Row label="Cosecha" value={formatDate(predio.points[0].fecha_cosecha)} />
          </View>
        )}

        <TouchableOpacity
          style={styles.mapButton}
          onPress={() =>
            router.push({
              pathname: '/(tabs)/mapa' as any,
              params: { focusId: String(predio.id) },
            })
          }
        >
          <Text style={styles.mapButtonText}>🗺️  Ver en el mapa</Text>
        </TouchableOpacity>
      </ScrollView>
    </>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

function formatDate(d?: string) {
  if (!d) return '-';
  return new Date(d).toLocaleDateString();
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  section: { backgroundColor: '#fff', margin: 12, padding: 14, borderRadius: 8 },
  sectionTitle: { fontSize: 14, fontWeight: '600', color: '#666', marginBottom: 8, textTransform: 'uppercase' },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#eee' },
  label: { color: '#666', flex: 1 },
  value: { fontWeight: '500', flex: 1, textAlign: 'right' },
  mapButton: { backgroundColor: '#1d4ed8', margin: 12, padding: 14, borderRadius: 8 },
  mapButtonText: { color: '#fff', textAlign: 'center', fontWeight: '600', fontSize: 16 },
});