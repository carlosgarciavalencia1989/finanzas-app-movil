import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { pedirConToken, SesionVencidaError } from '@/services/api';
import { borrarToken } from '@/services/sesion';
import { formatoCOP } from '@/utils/formato';

type Resumen = {
  ingresos: number;
  gastos: number;
  saldo: number;
};

type Perfil = {
  id: number;
  nombre: string;
  email: string;
};

const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio',
  'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

function fechaDeHoy() {
  const hoy = new Date();
  return `${DIAS[hoy.getDay()]}, ${hoy.getDate()} de ${MESES[hoy.getMonth()]}`;
}

export default function InicioScreen() {
  const router = useRouter();
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [resumen, setResumen] = useState<Resumen | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    async function cargarDatos() {
      try {
        const [datosPerfil, datosResumen] = await Promise.all([
          pedirConToken('/perfil'),
          pedirConToken('/analisis/resumen'),
        ]);
        setPerfil(datosPerfil);
        setResumen(datosResumen);
      } catch (e) {
        if (e instanceof SesionVencidaError) {
          router.replace('/login');
          return;
        }
        console.log('Error al cargar el inicio:', e);
        setError('No se pudieron cargar tus datos');
      }
    }

    cargarDatos();
  }, []);

  async function cerrarSesion() {
    await borrarToken();
    router.replace('/login');
  }

  if (error !== '') {
    return (
      <View style={styles.centrado}>
        <Text style={styles.textoError}>{error}</Text>
      </View>
    );
  }

  if (perfil === null || resumen === null) {
    return (
      <View style={styles.centrado}>
        <ActivityIndicator size="large" color="#1F6F5C" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.pantalla} contentContainerStyle={styles.contenido}>
      <View style={styles.header}>
        <View>
          <Text style={styles.fecha}>{fechaDeHoy()}</Text>
          <Text style={styles.saludo}>Hola, {perfil.nombre}</Text>
        </View>
        <View style={styles.avatar}>
          <Text style={styles.avatarTexto}>{perfil.nombre.charAt(0).toUpperCase()}</Text>
        </View>
      </View>

      <View style={styles.tarjetaSaldo}>
        <Text style={styles.eyebrow}>SALDO TOTAL</Text>
        <Text style={styles.saldo}>{formatoCOP(resumen.saldo)}</Text>

        <View style={styles.filaMini}>
          <View style={styles.mini}>
            <Text style={styles.miniEtiqueta}>Ingresos</Text>
            <Text style={styles.miniMonto}>{formatoCOP(resumen.ingresos)}</Text>
          </View>
          <View style={styles.mini}>
            <Text style={styles.miniEtiqueta}>Gastos</Text>
            <Text style={styles.miniMonto}>{formatoCOP(resumen.gastos)}</Text>
          </View>
        </View>
      </View>

      <TouchableOpacity style={styles.botonSalir} onPress={cerrarSesion}>
        <Text style={styles.botonSalirTexto}>Cerrar sesión</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  pantalla: {
    flex: 1,
    backgroundColor: '#EAEAED',
  },
  contenido: {
    paddingHorizontal: 20,
    paddingTop: 56,
    paddingBottom: 32,
    gap: 14,
  },
  centrado: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#EAEAED',
  },
  textoError: {
    color: '#B5402E',
    fontSize: 15,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  fecha: {
    fontSize: 12,
    color: '#85858C',
  },
  saludo: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1A1A1D',
    marginTop: 2,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#1F6F5C',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarTexto: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  tarjetaSaldo: {
    backgroundColor: '#1A1A1D',
    borderRadius: 24,
    padding: 20,
  },
  eyebrow: {
    fontSize: 10,
    letterSpacing: 1.5,
    color: '#CFEA5E',
  },
  saldo: {
    fontSize: 34,
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: 6,
  },
  filaMini: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
  mini: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 14,
    padding: 12,
  },
  miniEtiqueta: {
    fontSize: 12,
    color: '#9A9AA2',
  },
  miniMonto: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: 4,
  },
  botonSalir: {
    marginTop: 24,
    borderWidth: 1,
    borderColor: '#E1E1E5',
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
  },
  botonSalirTexto: {
    color: '#85858C',
    fontSize: 15,
    fontWeight: '600',
  },
});