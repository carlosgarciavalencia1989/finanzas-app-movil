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

import ModalTransaccion from '@/components/modal-transaccion';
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

type Presupuesto = {
  id: number;
  categoria: string;
  limite: number;
  gastado: number;
  porcentaje: number;
  estado: string;
};

type Transaccion = {
  id: number;
  monto: number;
  tipo: string;
  categoria: string;
  descripcion: string | null;
  fecha: string;
};

type Alerta = {
  tipo: 'roja' | 'ambar';
  mensaje: string;
};

const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio',
  'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

const COLORES_CATEGORIA: Record<string, string> = {
  Comida: '#1F6F5C',
  Transporte: '#DD9F38',
  Ocio: '#D45F4D',
  Hogar: '#7C8B9A',
  Nómina: '#3E8C5C',
  Freelance: '#3E8C5C',
};

function fechaDeHoy() {
  const hoy = new Date();
  return `${DIAS[hoy.getDay()]}, ${hoy.getDate()} de ${MESES[hoy.getMonth()]}`;
}

function fechaCorta(fechaTexto: string) {
  const fecha = new Date(fechaTexto);
  return `${fecha.getDate()} ${MESES[fecha.getMonth()].slice(0, 3)}`;
}

function colorPorPorcentaje(porcentaje: number) {
  if (porcentaje >= 100) {
    return '#D45F4D';
  }
  if (porcentaje >= 80) {
    return '#DD9F38';
  }
  return '#3E8C5C';
}

function buscarAlerta(presupuestos: Presupuesto[]): Alerta | null {
  const excedido = presupuestos.find((p) => p.porcentaje >= 100);
  if (excedido) {
    return {
      tipo: 'roja',
      mensaje: `⚠ ${excedido.categoria}: te pasaste ${formatoCOP(excedido.gastado - excedido.limite)}`,
    };
  }

  const cerca = presupuestos.find((p) => p.porcentaje >= 80);
  if (cerca) {
    return {
      tipo: 'ambar',
      mensaje: `${cerca.categoria}: te quedan ${formatoCOP(cerca.limite - cerca.gastado)} este mes`,
    };
  }

  return null;
}

export default function InicioScreen() {
  const router = useRouter();
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [resumen, setResumen] = useState<Resumen | null>(null);
  const [presupuestos, setPresupuestos] = useState<Presupuesto[]>([]);
  const [transacciones, setTransacciones] = useState<Transaccion[]>([]);
  const [error, setError] = useState('');
  const [modalVisible, setModalVisible] = useState(false);

  async function cargarDatos() {
    try {
      const [datosPerfil, datosResumen, datosPresupuestos, datosTransacciones] =
        await Promise.all([
          pedirConToken('/perfil'),
          pedirConToken('/analisis/resumen'),
          pedirConToken('/presupuestos'),
          pedirConToken('/transacciones'),
        ]);
      setPerfil(datosPerfil);
      setResumen(datosResumen);
      setPresupuestos(datosPresupuestos);
      setTransacciones(datosTransacciones);
    } catch (e) {
      if (e instanceof SesionVencidaError) {
        router.replace('/login');
        return;
      }
      console.log('Error al cargar el inicio:', e);
      setError('No se pudieron cargar tus datos');
    }
  }

  useEffect(() => {
    cargarDatos();
  }, []);

  function transaccionGuardada() {
    setModalVisible(false);
    cargarDatos();
  }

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

  const totalLimite = presupuestos.reduce((suma, p) => suma + p.limite, 0);
  const totalGastado = presupuestos.reduce((suma, p) => suma + p.gastado, 0);
  const porcentajeTotal = totalLimite > 0 ? Math.round((totalGastado / totalLimite) * 100) : 0;
  const colorTotal = colorPorPorcentaje(porcentajeTotal);
  const alerta = buscarAlerta(presupuestos);

  const recientes = [...transacciones]
    .sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime())
    .slice(0, 5);

  return (
    <View style={styles.pantalla}>
      <ScrollView contentContainerStyle={styles.contenido}>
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

        {alerta !== null && (
          <View style={alerta.tipo === 'roja' ? styles.alertaRoja : styles.alertaAmbar}>
            <Text style={alerta.tipo === 'roja' ? styles.alertaRojaTexto : styles.alertaAmbarTexto}>
              {alerta.mensaje}
            </Text>
          </View>
        )}

        {presupuestos.length > 0 && (
          <View style={styles.tarjeta}>
            <View style={styles.filaTitulo}>
              <Text style={styles.tarjetaTitulo}>Presupuesto del mes</Text>
              <Text style={[styles.porcentaje, { color: colorTotal }]}>{porcentajeTotal}%</Text>
            </View>

            <View style={styles.barraFondo}>
              <View
                style={[
                  styles.barraRelleno,
                  { width: `${Math.min(porcentajeTotal, 100)}%`, backgroundColor: colorTotal },
                ]}
              />
            </View>

            <Text style={styles.montos}>
              {formatoCOP(totalGastado)} de {formatoCOP(totalLimite)}
            </Text>
          </View>
        )}

        <View style={styles.tarjeta}>
          <Text style={styles.tarjetaTitulo}>Movimientos</Text>

          {recientes.length === 0 && (
            <Text style={styles.montos}>Aún no hay movimientos</Text>
          )}

          {recientes.map((t) => {
            const esIngreso = t.tipo === 'ingreso';
            const color = COLORES_CATEGORIA[t.categoria] ?? '#85858C';

            return (
              <View key={t.id} style={styles.fila}>
                <View style={[styles.icono, { backgroundColor: color }]}>
                  <Text style={styles.iconoTexto}>{t.categoria.charAt(0).toUpperCase()}</Text>
                </View>

                <View style={styles.filaTextos}>
                  <Text style={styles.filaNombre}>{t.descripcion ?? t.categoria}</Text>
                  <Text style={styles.filaSubtitulo}>
                    {t.categoria} · {fechaCorta(t.fecha)}
                  </Text>
                </View>

                <Text style={[styles.filaMonto, esIngreso && styles.filaMontoIngreso]}>
                  {esIngreso ? '+' : '-'}{formatoCOP(t.monto)}
                </Text>
              </View>
            );
          })}
        </View>

        <TouchableOpacity style={styles.botonSalir} onPress={cerrarSesion}>
          <Text style={styles.botonSalirTexto}>Cerrar sesión</Text>
        </TouchableOpacity>
      </ScrollView>

      <TouchableOpacity style={styles.fab} onPress={() => setModalVisible(true)}>
        <Text style={styles.fabTexto}>+</Text>
      </TouchableOpacity>

      <ModalTransaccion
        visible={modalVisible}
        onCerrar={() => setModalVisible(false)}
        onGuardado={transaccionGuardada}
      />
    </View>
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
    paddingBottom: 100,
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
  filaTitulo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tarjetaTitulo: {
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
  montos: {
    fontSize: 13,
    color: '#85858C',
    marginTop: 10,
  },
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 14,
  },
  icono: {
    width: 32,
    height: 32,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconoTexto: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  filaTextos: {
    flex: 1,
  },
  filaNombre: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A1A1D',
  },
  filaSubtitulo: {
    fontSize: 12,
    color: '#85858C',
    marginTop: 2,
  },
  filaMonto: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1A1A1D',
  },
  filaMontoIngreso: {
    color: '#3E8C5C',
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
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 50,
    height: 50,
    borderRadius: 18,
    backgroundColor: '#1A1A1D',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fabTexto: {
    color: '#CFEA5E',
    fontSize: 28,
    fontWeight: '600',
    marginTop: -2,
  },
});