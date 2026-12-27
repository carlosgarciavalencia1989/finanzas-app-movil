import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';

import { pedirConToken, SesionVencidaError } from '@/services/api';
import { formatoCOP } from '@/utils/formato';
import { buscarAlerta, colorPorPorcentaje, Presupuesto } from '@/utils/presupuestos';

export default function PresupuestosScreen() {
  const router = useRouter();
  const [presupuestos, setPresupuestos] = useState<Presupuesto[] | null>(null);
  const [error, setError] = useState('');

  async function cargarPresupuestos() {
    try {
      const datos = await pedirConToken('/presupuestos');
      setPresupuestos(datos);
      setError('');
    } catch (e) {
      if (e instanceof SesionVencidaError) {
        router.replace('/login');
        return;
      }
      console.log('Error al cargar presupuestos:', e);
      setError('No se pudieron cargar tus presupuestos');
    }
  }

  useFocusEffect(
    useCallback(() => {
      cargarPresupuestos();
    }, [])
  );

  if (error !== '') {
    return (
      <View style={styles.centrado}>
        <Text style={styles.textoError}>{error}</Text>
      </View>
    );
  }

  if (presupuestos === null) {
    return (
      <View style={styles.centrado}>
        <ActivityIndicator size="large" color="#1F6F5C" />
      </View>
    );
  }

  const totalLimite = presupuestos.reduce((suma, p) => suma + p.limite, 0);
  const totalGastado = presupuestos.reduce((suma, p) => suma + p.gastado, 0);
  const alerta = buscarAlerta(presupuestos);

  return (
    <ScrollView style={styles.pantalla} contentContainerStyle={styles.contenido}>
      <View>
        <Text style={styles.titulo}>Presupuestos</Text>
        <Text style={styles.subtitulo}>
          {formatoCOP(totalGastado)} de {formatoCOP(totalLimite)} este mes
        </Text>
      </View>

      {alerta !== null && (
        <View style={alerta.tipo === 'roja' ? styles.alertaRoja : styles.alertaAmbar}>
          <Text style={alerta.tipo === 'roja' ? styles.alertaRojaTexto : styles.alertaAmbarTexto}>
            {alerta.mensaje}
          </Text>
        </View>
      )}

      {presupuestos.length === 0 && (
        <View style={styles.tarjeta}>
          <Text style={styles.detalle}>Aún no tienes presupuestos</Text>
        </View>
      )}

      {presupuestos.map((p) => {
        const color = colorPorPorcentaje(p.porcentaje);
        const excedido = p.porcentaje >= 100;

        return (
          <View key={p.id} style={excedido ? styles.tarjetaExcedida : styles.tarjeta}>
            <View style={styles.filaTitulo}>
              <Text style={styles.categoria}>{p.categoria}</Text>
              <Text style={[styles.porcentaje, { color }]}>{p.porcentaje}%</Text>
            </View>

            <View style={styles.barraFondo}>
              <View
                style={[
                  styles.barraRelleno,
                  { width: `${Math.min(p.porcentaje, 100)}%`, backgroundColor: color },
                ]}
              />
            </View>

            <Text style={styles.detalle}>
              {formatoCOP(p.gastado)} / {formatoCOP(p.limite)} · {p.porcentaje}%
            </Text>

            {excedido && (
              <Text style={styles.textoExcedido}>
                ⚠ Te pasaste {formatoCOP(p.gastado - p.limite)}
              </Text>
            )}
          </View>
        );
      })}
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
  alertaRoja: {
    backgroundColor: '#FBEEEB',
    borderWidth: 1,
    borderColor: '#D45F4D',
    borderRadius: 16,
    padding: 14,
  },
  alertaRojaTexto: {
    color: '#B5402E',
    fontSize: 14,
    fontWeight: '600',
  },
  alertaAmbar: {
    backgroundColor: '#FBF3E4',
    borderWidth: 1,
    borderColor: '#DD9F38',
    borderRadius: 16,
    padding: 14,
  },
  alertaAmbarTexto: {
    color: '#9A6A12',
    fontSize: 14,
    fontWeight: '600',
  },
  tarjeta: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
  },
  tarjetaExcedida: {
    backgroundColor: '#FBEEEB',
    borderWidth: 1,
    borderColor: '#D45F4D',
    borderRadius: 20,
    padding: 18,
  },
  filaTitulo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoria: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1A1A1D',
  },
  porcentaje: {
    fontSize: 14,
    fontWeight: '700',
  },
  barraFondo: {
    height: 8,
    borderRadius: 8,
    backgroundColor: '#E3E3E8',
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
  textoExcedido: {
    fontSize: 13,
    fontWeight: '700',
    color: '#B5402E',
    marginTop: 6,
  },
});