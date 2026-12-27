import { Stack, useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

import { pedirConToken, SesionVencidaError } from '@/services/api';
import { formatoCOP } from '@/utils/formato';

function soloDigitos(texto: string) {
  return texto.replace(/\D/g, '');
}

export default function NuevaMetaScreen() {
  const router = useRouter();
  const [nombre, setNombre] = useState('');
  const [objetivo, setObjetivo] = useState('');
  const [meses, setMeses] = useState('');
  const [guardando, setGuardando] = useState(false);

  const objetivoNumero = Number(objetivo);
  const mesesNumero = Number(meses);
  const cuota = objetivoNumero > 0 && mesesNumero > 0 ? objetivoNumero / mesesNumero : 0;

  async function crearMeta() {
    if (nombre.trim() === '') {
      alert('Escribe un nombre para la meta');
      return;
    }
    if (objetivoNumero <= 0) {
      alert('Escribe el monto objetivo');
      return;
    }
    if (mesesNumero <= 0) {
      alert('Escribe el plazo en meses');
      return;
    }

    setGuardando(true);
    try {
      await pedirConToken('/metas', {
        method: 'POST',
        body: {
          nombre: nombre.trim(),
          objetivo: objetivoNumero,
          meses: mesesNumero,
        },
      });
      router.back();
    } catch (e) {
      if (e instanceof SesionVencidaError) {
        router.replace('/login');
        return;
      }
      console.log('Error al crear la meta:', e);
      alert('No se pudo crear la meta. Revisa la conexión con el servidor');
    } finally {
      setGuardando(false);
    }
  }

  return (
    <ScrollView style={styles.pantalla} contentContainerStyle={styles.contenido}>
      <Stack.Screen options={{ title: 'Nueva meta' }} />

      <View>
        <Text style={styles.etiqueta}>Nombre</Text>
        <TextInput
          style={styles.input}
          placeholder="Ej: Viaje, carro, estudio"
          value={nombre}
          onChangeText={setNombre}
        />
      </View>

      <View>
        <Text style={styles.etiqueta}>Monto objetivo</Text>
        <TextInput
          style={styles.input}
          placeholder="Ej: 5000000"
          keyboardType="number-pad"
          value={objetivo}
          onChangeText={(texto) => setObjetivo(soloDigitos(texto))}
          maxLength={10}
        />
        {objetivoNumero > 0 && <Text style={styles.ayuda}>{formatoCOP(objetivoNumero)}</Text>}
      </View>

      <View>
        <Text style={styles.etiqueta}>Plazo en meses</Text>
        <TextInput
          style={styles.input}
          placeholder="Ej: 12"
          keyboardType="number-pad"
          value={meses}
          onChangeText={(texto) => setMeses(soloDigitos(texto))}
          maxLength={3}
        />
      </View>

      <View style={styles.tarjetaCuota}>
        <Text style={styles.eyebrow}>CUOTA MENSUAL SUGERIDA</Text>
        <Text style={styles.cuota}>{formatoCOP(cuota)}/mes</Text>
        {cuota > 0 && (
          <Text style={styles.desglose}>
            {formatoCOP(objetivoNumero)} ÷ {mesesNumero} {mesesNumero === 1 ? 'mes' : 'meses'}
          </Text>
        )}
      </View>

      <TouchableOpacity
        style={[styles.boton, guardando && styles.botonDeshabilitado]}
        onPress={crearMeta}
        disabled={guardando}>
        <Text style={styles.botonTexto}>{guardando ? 'Creando...' : 'Crear meta'}</Text>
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
    padding: 20,
    gap: 16,
  },
  etiqueta: {
    fontSize: 13,
    fontWeight: '600',
    color: '#85858C',
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#E1E1E5',
  },
  ayuda: {
    fontSize: 13,
    color: '#1F6F5C',
    marginTop: 6,
  },
  tarjetaCuota: {
    backgroundColor: '#1A1A1D',
    borderRadius: 24,
    padding: 20,
  },
  eyebrow: {
    fontSize: 10,
    letterSpacing: 1.5,
    color: '#CFEA5E',
  },
  cuota: {
    fontSize: 30,
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: 6,
  },
  desglose: {
    fontSize: 13,
    color: '#9A9AA2',
    marginTop: 6,
  },
  boton: {
    backgroundColor: '#1F6F5C',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
  },
  botonDeshabilitado: {
    opacity: 0.6,
  },
  botonTexto: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});