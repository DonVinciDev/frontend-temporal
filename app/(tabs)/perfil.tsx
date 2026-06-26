import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../../src/context/auth';

export default function PerfilScreen() {
  const { user, signOut, sessId } = useAuth();

  const tipoUsuario: any = { 1: 'Asesor', 2: 'Supervisor', 3: 'Coordinador' };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Perfil</Text>
      <View style={styles.card}>
        <Row label="Nombre" value={user?.nombre || '-'} />
        <Row label="ID Asesor" value={String(user?.id_asesor || '-')} />
        <Row label="Tipo" value={tipoUsuario[user?.tipo_usuario || 0] || '-'} />
        <Row label="País" value={user?.pais || '-'} />
        <Row label="Sesión" value={sessId?.slice(0, 8) + '...'} />
      </View>
      <TouchableOpacity style={styles.button} onPress={signOut}>
        <Text style={styles.buttonText}>Cerrar sesión</Text>
      </TouchableOpacity>
    </View>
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

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#f5f5f5' },
  title: { fontSize: 24, fontWeight: '600', marginBottom: 16 },
  card: { backgroundColor: '#fff', padding: 16, borderRadius: 8, marginBottom: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#eee' },
  label: { color: '#666' },
  value: { fontWeight: '500' },
  button: { backgroundColor: '#dc2626', padding: 14, borderRadius: 8 },
  buttonText: { color: '#fff', textAlign: 'center', fontWeight: '600' },
});