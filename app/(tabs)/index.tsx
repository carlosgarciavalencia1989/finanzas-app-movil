import { useRouter } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { borrarToken } from '@/services/sesion';

export default function InicioScreen() {
  const router = useRouter();

  async function cerrarSesion() {
    await borrarToken();
    router.replace('/login');
  }

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Inicio</Text>
      <Text style={styles.subtitulo}>Ya iniciaste sesión</Text>

      <TouchableOpacity style={styles.boton} onPress={cerrarSesion}>
        <Text style={styles.botonTexto}>Cerrar sesión</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    backgroundColor: '#EAEAED',
  },
  titulo: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1A1A1D',
    textAlign: 'center',
  },
  subtitulo: {
    fontSize: 15,
    color: '#85858C',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 32,
  },
  boton: {
    backgroundColor: '#1A1A1D',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
  },
  botonTexto: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});