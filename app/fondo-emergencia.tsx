import Slider from '@react-native-community/slider';
import { Stack, useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

import { pedirConToken, SesionVencidaError } from '@/services/api';
import { formatoCOP } from '@/utils/formato';

const OPCIONES_COLCHON = [3, 6, 9, 12];

function soloDigitos(texto: string) {
  return texto.replace(/\D/g, '');
}

export default function FondoEmergenciaScreen() {
  const router = useRouter();
  const [gastos, setGastos] = useState('');
  const [mesesColchon, setMesesColchon] = useState(6);
  const [plazo, setPlazo] = useState(12);
  const [guardando, setGuardando] = useState(false);

  const gastosNumero = Number(gastos);
  const objetivo = gastosNumero * mesesColchon;
  const cuota = objetivo / plazo;

  async function crearComoMeta() {
    if (gastosNumero <= 0) {
      alert('Escribe tus gastos esenciales del mes');
      return;
    }

    setGuardando(true);
    try {
      await pedirConToken('/metas', {
        method: 'POST',
        body: {
          nombre: 'Fondo de emergencia',
          objetivo: objetivo,
          meses: plazo,
        },
      });
      router.back();
    } catch (e) {
      if (e instanceof SesionVencidaError) {
        router.replace('/login');
        return;
      }
      console.log('Error al crear el fondo de emergencia:', e);
      alert('No se pudo crear la meta. Revisa la conexión con el servidor');
    } finally {
      setGuardando(false);
    }
  }

  return (
    <ScrollView style={styles.pantalla} contentContainerStyle={styles.contenido}>
      <Stack.Screen options={{ title: 'Fondo de emergencia' }} />

      <View>
        <Text style={styles.etiqueta}>Gastos esenciales del mes</Text>
        <TextInput
          style={styles.input}
          placeholder="Ej: 1500000"
          keyboardType="number-pad"
          value={gastos}
          onChangeText={(texto) => setGastos(soloDigitos(texto))}
          maxLength={10}
        />
        {gastosNumero > 0 && <Text style={styles.ayuda}>{formatoCOP(gastosNumero)}</Text>}
      </View>

      <View>
        <Text style={styles.etiqueta}>Meses de colchón</Text>
        <View style={styles.chips}>
          {OPCIONES_COLCHON.map((opcion) => (
            <TouchableOpacity
              key={opcion}
              style={[styles.chip, mesesColchon === opcion && styles.chipActivo]}
              onPress={() => setMesesColchon(opcion)}>
              <Text style={[styles.chipTexto, mesesColchon === opcion && styles.chipTextoActivo]}>
                {opcion}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View>
        <View style={styles.filaEtiqueta}>
          <Text style={styles.etiqueta}>Plazo para lograrlo</Text>
          <Text style={styles.valorPlazo}>{plazo} meses</Text>
        </View>
        <Slider
          minimumValue={3}
          maximumValue={36}
          step={1}
          value={plazo}
          onValueChange={setPlazo}
          minimumTrackTintColor="#1F6F5C"
          maximumTrackTintColor="#E3E3E8"
          thumbTintColor="#1F6F5C"
        />
      </View>

      <View style={styles.tarjetaResultado}>
        <Text style={styles.eyebrow}>DEBES AHORRAR</Text>
        <Text style={styles.cuota}>{formatoCOP(cuota)}/mes</Text>
        <View style={styles.filaResultado}>
          <Text style={styles.resultadoTexto}>Meta total: {formatoCOP(objetivo)}</Text>
          <Text style={styles.resultadoTexto}>{mesesColchon}× gastos</Text>
        </View>
      </View>

      <TouchableOpacity
        style={[styles.boton, guardando && styles.botonDeshabilitado]}
        onPress={crearComoMeta}
        disabled={guardando}>
        <Text style={styles.botonTexto}>{guardando ? 'Creando...' : 'Crear como meta'}</Text>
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
    gap: 20,
  },
  etiqueta: {
    fontSize: 13,
    fontWeight: '600',
    color: '#85858C',
    marginBottom: 8,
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
  chips: {
    flexDirection: 'row',
    gap: 10,
  },
  chip: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E1E1E5',
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
  },
  chipActivo: {
    backgroundColor: '#1F6F5C',
    borderColor: '#1F6F5C',
  },
  chipTexto: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1A1A1D',
  },
  chipTextoActivo: {
    color: '#FFFFFF',
  },
  filaEtiqueta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  valorPlazo: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1A1A1D',
  },
  tarjetaResultado: {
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
  filaResultado: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  resultadoTexto: {
    fontSize: 13,
    color: '#9A9AA2',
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