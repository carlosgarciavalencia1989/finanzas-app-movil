import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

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

export default function MetasScreen() {
  const router = useRouter();
  const [metas, setMetas] = useState<Meta[] | null>(null);
  const [error, setError] = useState('');

  async function cargarMetas() {
    try {
      const datos = await pedirConToken('/metas');
      setMetas(datos);
      setError('');
    } catch (e) {
      if (e instanceof SesionVencidaError) {
        router.replace('/login');
        return;
      }
      console.log('Error al cargar metas:', e);
      setError('No se pudieron cargar tus metas');
    }
  }

  useFocusEffect(
    useCallback(() => {
      cargarMetas();
    }, [])
  );

  if (error !== '') {
    return (
      <View style={styles.centrado}>
        <Text style={styles.textoError}>{error}</Text>
      </View>
    );
  }

  if (metas === null) {
    return (
      <View style={styles.centrado}>
        <ActivityIndicator size="large" color="#1F6F5C" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.pantalla} contentContainerStyle={styles.contenido}>
      <View>
        <Text style={styles.titulo}>Metas</Text>
        <Text style={styles.subtitulo}>Tu ahorro, paso a paso</Text>
      </View>

      <TouchableOpacity style={styles.tarjetaFondo} onPress={() => router.push('/fondo-emergencia')}>
        <Text style={styles.fondoTitulo}>Calcula tu fondo de emergencia</Text>
        <Text style={styles.fondoTexto}>Cuánto ahorrar cada mes para tener tu colchón</Text>
      </TouchableOpacity>

      {metas.length === 0 && (
        <View style={styles.tarjeta}>
          <Text style={styles.detalle}>Aún no tienes metas de ahorro</Text>
        </View>
      )}

      {metas.map((meta, indice) => {
        const esHeroe = indice === 0;

        return (
          <TouchableOpacity
            key={meta.id}
            style={esHeroe ? styles.tarjetaHeroe : styles.tarjeta}
            onPress={() => router.push(`/meta/${meta.id}`)}>
            <View style={styles.filaTitulo}>
              <Text style={esHeroe ? styles.nombreHeroe : styles.nombre}>{meta.nombre}</Text>
              <Text style={esHeroe ? styles.porcentajeHeroe : styles.porcentaje}>
                {meta.porcentaje}%
              </Text>
            </View>

            <Text style={esHeroe ? styles.montosHeroe : styles.montos}>
              {abreviarCOP(meta.ahorrado)} de {abreviarCOP(meta.objetivo)}
            </Text>

            <View style={esHeroe ? styles.barraFondoHeroe : styles.barraFondo}>
              <View
                style={[
                  styles.barraRelleno,
                  {
                    width: `${Math.min(meta.porcentaje, 100)}%`,
                    backgroundColor: esHeroe ? '#CFEA5E' : '#1F6F5C',
                  },
                ]}
              />
            </View>

            <Text style={esHeroe ? styles.cuotaHeroe : styles.detalle}>
              Cuota sugerida: {formatoCOP(meta.cuota_mensual)}/mes
            </Text>
          </TouchableOpacity>
        );
      })}

      <TouchableOpacity style={styles.botonNueva} onPress={() => router.push('/nueva-meta')}>
        <Text style={styles.botonNuevaTexto}>+ Nueva meta de ahorro</Text>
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
  titulo: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1A1A1D',
  },
  subtitulo: {
    fontSize: 14,
    color: '#85858C',
    marginTop: 4,
  },
  tarjetaFondo: {
    backgroundColor: '#1F6F5C',
    borderRadius: 20,
    padding: 18,
  },
  fondoTitulo: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  fondoTexto: {
    fontSize: 13,
    color: '#D6EAE3',
    marginTop: 4,
  },
  tarjeta: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
  },
  tarjetaHeroe: {
    backgroundColor: '#1A1A1D',
    borderRadius: 24,
    padding: 20,
  },
  filaTitulo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  nombre: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1A1A1D',
  },
  nombreHeroe: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  porcentaje: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1F6F5C',
  },
  porcentajeHeroe: {
    fontSize: 14,
    fontWeight: '700',
    color: '#CFEA5E',
  },
  montos: {
    fontSize: 13,
    color: '#85858C',
    marginTop: 6,
  },
  montosHeroe: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: 8,
  },
  barraFondo: {
    height: 8,
    borderRadius: 8,
    backgroundColor: '#E3E3E8',
    marginTop: 12,
    overflow: 'hidden',
  },
  barraFondoHeroe: {
    height: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.12)',
    marginTop: 12,
    overflow: 'hidden',
  },
  barraRelleno: {
    height: 8,
    borderRadius: 8,
  },
  detalle: {
    fontSize: 13,
    color: '#85858C',
    marginTop: 10,
  },
  cuotaHeroe: {
    fontSize: 13,
    color: '#9A9AA2',
    marginTop: 10,
  },
  botonNueva: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#85858C',
    borderRadius: 20,
    padding: 18,
    alignItems: 'center',
  },
  botonNuevaTexto: {
    fontSize: 15,
    fontWeight: '600',
    color: '#85858C',
  },
});