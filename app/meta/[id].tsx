import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { pedirConToken, SesionVencidaError } from '@/services/api';
import { abreviarCOP, formatoCOP } from '@/utils/formato';

type Meta = {
  id: number;
  nombre: string;
  objetivo: number;
  meses: number;
  ahorrado: number;
  cuota_mensual: number;
  porcentaje: number;
  falta: number;
};

const TAMANO = 200;
const GROSOR = 16;
const RADIO = (TAMANO - GROSOR) / 2;
const CIRCUNFERENCIA = 2 * Math.PI * RADIO;

function AnilloProgreso({ porcentaje }: { porcentaje: number }) {
  const progreso = Math.min(porcentaje, 100) / 100;
  const espacioVacio = CIRCUNFERENCIA * (1 - progreso);

  return (
    <Svg width={TAMANO} height={TAMANO}>
      <Circle
        cx={TAMANO / 2}
        cy={TAMANO / 2}
        r={RADIO}
        stroke="#E3E3E8"
        strokeWidth={GROSOR}
        fill="none"
      />
      {progreso > 0 && (
        <Circle
          cx={TAMANO / 2}
          cy={TAMANO / 2}
          r={RADIO}
          stroke="#1F6F5C"
          strokeWidth={GROSOR}
          fill="none"
          strokeDasharray={CIRCUNFERENCIA}
          strokeDashoffset={espacioVacio}
          strokeLinecap="round"
          transform={`rotate(-90 ${TAMANO / 2} ${TAMANO / 2})`}
        />
      )}
    </Svg>
  );
}

export default function DetalleMetaScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [meta, setMeta] = useState<Meta | null>(null);
  const [error, setError] = useState('');
  const [aportando, setAportando] = useState(false);

  async function cargarMeta() {
    try {
      const metas: Meta[] = await pedirConToken('/metas');
      const encontrada = metas.find((m) => m.id === Number(id));
      if (encontrada === undefined) {
        setError('No se encontró la meta');
        return;
      }
      setMeta(encontrada);
    } catch (e) {
      if (e instanceof SesionVencidaError) {
        router.replace('/login');
        return;
      }
      console.log('Error al cargar la meta:', e);
      setError('No se pudo cargar la meta');
    }
  }

  useEffect(() => {
    cargarMeta();
  }, [id]);

  async function aportar() {
    if (meta === null) {
      return;
    }

    setAportando(true);
    try {
      const actualizada: Meta = await pedirConToken(`/metas/${meta.id}/aportar`, {
        method: 'POST',
        body: { monto: meta.cuota_mensual },
      });
      setMeta(actualizada);
    } catch (e) {
      if (e instanceof SesionVencidaError) {
        router.replace('/login');
        return;
      }
      console.log('Error al aportar:', e);
      alert('No se pudo registrar el aporte. Revisa la conexión con el servidor');
    } finally {
      setAportando(false);
    }
  }

  if (error !== '') {
    return (
      <View style={styles.centrado}>
        <Stack.Screen options={{ title: 'Meta' }} />
        <Text style={styles.textoError}>{error}</Text>
      </View>
    );
  }

  if (meta === null) {
    return (
      <View style={styles.centrado}>
        <Stack.Screen options={{ title: 'Meta' }} />
        <ActivityIndicator size="large" color="#1F6F5C" />
      </View>
    );
  }

  const cumplida = meta.porcentaje >= 100;

  return (
    <ScrollView style={styles.pantalla} contentContainerStyle={styles.contenido}>
      <Stack.Screen options={{ title: meta.nombre }} />

      <View style={styles.tarjetaAnillo}>
        <View style={styles.contenedorAnillo}>
          <AnilloProgreso porcentaje={meta.porcentaje} />
          <View style={styles.centroAnillo}>
            <Text style={styles.porcentaje}>{meta.porcentaje}%</Text>
            <Text style={styles.montos}>
              {abreviarCOP(meta.ahorrado)} de {abreviarCOP(meta.objetivo)}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.tarjeta}>
        <View style={styles.fila}>
          <Text style={styles.etiqueta}>Cuota mensual</Text>
          <Text style={styles.valor}>{formatoCOP(meta.cuota_mensual)}</Text>
        </View>
        <View style={styles.fila}>
          <Text style={styles.etiqueta}>Plazo</Text>
          <Text style={styles.valor}>{meta.meses} meses</Text>
        </View>
        <View style={styles.fila}>
          <Text style={styles.etiqueta}>Te falta</Text>
          <Text style={styles.valor}>{formatoCOP(meta.falta)}</Text>
        </View>
      </View>

      <TouchableOpacity
        style={[styles.boton, (aportando || cumplida) && styles.botonDeshabilitado]}
        onPress={aportar}
        disabled={aportando || cumplida}>
        <Text style={styles.botonTexto}>
          {cumplida
            ? '¡Meta cumplida! 🎉'
            : aportando
              ? 'Aportando...'
              : `Aportar ${formatoCOP(meta.cuota_mensual)} este mes`}
        </Text>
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
  tarjetaAnillo: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    paddingVertical: 28,
    alignItems: 'center',
  },
  contenedorAnillo: {
    width: TAMANO,
    height: TAMANO,
    justifyContent: 'center',
    alignItems: 'center',
  },
  centroAnillo: {
    position: 'absolute',
    alignItems: 'center',
  },
  porcentaje: {
    fontSize: 40,
    fontWeight: '800',
    color: '#1A1A1D',
  },
  montos: {
    fontSize: 13,
    color: '#85858C',
    marginTop: 4,
  },
  tarjeta: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    gap: 12,
  },
  fila: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  etiqueta: {
    fontSize: 14,
    color: '#85858C',
  },
  valor: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1A1A1D',
  },
  boton: {
    backgroundColor: '#1A1A1D',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
  },
  botonDeshabilitado: {
    opacity: 0.6,
  },
  botonTexto: {
    color: '#CFEA5E',
    fontSize: 16,
    fontWeight: '700',
  },
});