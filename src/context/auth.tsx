import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { authApi } from '../api/auth';

interface User {
  id_asesor: number;
  tipo_usuario: number;
  pais: string;
  nombre?: string;
}

interface AuthContextType {
  user: User | null;
  sessId: string | null;
  loading: boolean;
  signIn: (user: string, password: string) => Promise<{ ok: boolean; message: string }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [sessId, setSessId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStoredSession();
  }, []);

  async function loadStoredSession() {
    try {
      const storedSess = await AsyncStorage.getItem('sess_id');
      const storedUser = await AsyncStorage.getItem('user');
      if (storedSess && storedUser) {
        setSessId(storedSess);
        setUser(JSON.parse(storedUser));
      }
    } catch (e) {
      console.error('Error cargando sesión:', e);
    } finally {
      setLoading(false);
    }
  }

  async function signIn(username: string, password: string) {
    try {
      const { data } = await authApi.signin(username, password);
      if (data.status === 'ok' && data.content?.sess_id) {
        const userData = {
          id_asesor: data.content.id_asesor,
          tipo_usuario: data.content.tipo_usuario,
          pais: data.content.pais,
          nombre: data.content.nombre,
        };
        await AsyncStorage.setItem('sess_id', data.content.sess_id);
        await AsyncStorage.setItem('user', JSON.stringify(userData));
        setSessId(data.content.sess_id);
        setUser(userData);
        return { ok: true, message: 'Login correcto' };
      }
      return { ok: false, message: data.message || 'Credenciales inválidas' };
    } catch (e: any) {
      return { ok: false, message: e.message };
    }
  }

  async function signOut() {
    await AsyncStorage.multiRemove(['sess_id', 'user']);
    setSessId(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, sessId, loading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}