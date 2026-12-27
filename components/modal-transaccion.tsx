import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { pedirConToken, SesionVencidaError } from '@/services/api';
import { formatoCOP } from '@/utils/formato';

type TipoTransaccion = 'gasto' | 'ingreso';

type Props = {
  visible: boolean;
  onCerrar: () => void;
  onGuardado: () => void;
};

const CATEGORIAS: Record<TipoTransaccion, string[]> = {
  gasto: ['Comida', 'Transporte', 'Ocio', 'Hogar'],
  ingreso: ['Nómina', 'Freelance', 'Regalo', 'Otro'],
};

const TECLAS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '000', '0', '⌫'];

const MAX_DIGITOS = 10;

export default function ModalTransaccion({ visible, onCerrar, onGuardado }: Props) {
  const router = useRouter();
  const [tipo, setTipo] = useState<TipoTransaccion>('gasto');
  const [monto, setMonto] = useState('');
  const [categoria, setCategoria] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  const colorTipo = tipo === 'gasto' ? '#1A1A1D' : '#3E8C5C';

  function cambiarTipo(nuevoTipo: TipoTransaccion) {
    setTipo(nuevoTipo);
    setCategoria(null);
  }

  function presionarTecla(tecla: string) {
    if (tecla === '⌫') {
      setMonto(monto.slice(0, -1));
      return;
    }

    if (monto === '' && tecla.startsWith('0')) {
      return;
    }

    const nuevoMonto = monto + tecla;
    if (nuevoMonto.length > MAX_DIGITOS) {
      return;
    }

    setMonto(nuevoMonto);
  }

  function limpiar() {
    setTipo('gasto');
    setMonto('');
    setCategoria(null);
  }

  function cerrar() {
    limpiar();
    onCerrar();
  }

  async function guardar() {
    if (monto === '') {
      alert('Escribe un monto');
      return;
    }
    if (categoria === null) {
      alert('Elige una categoría');
      return;
    }

    setGuardando(true);
    try {
      await pedirConToken('/transacciones', {
        method: 'POST',
        body: {
          monto: Number(monto),
          tipo: tipo,
          categoria: categoria,
        },
      });
      limpiar();
      onGuardado();
    } catch (e) {
      if (e instanceof SesionVencidaError) {
        cerrar();
        router.replace('/login');
        return;
      }
      console.log('Error al guardar la transacción:', e);
      alert('No se pudo guardar. Revisa la conexión con el servidor');
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={cerrar}>
      <Pressable style={styles.fondo} onPress={cerrar} />

      <View style={styles.hoja}>
        <View style={styles.selector}>
          {(['gasto', 'ingreso'] as TipoTransaccion[]).map((opcion) => (
            <TouchableOpacity
              key={opcion}
              style={[styles.opcion, tipo === opcion && styles.opcionActiva]}
              onPress={() => cambiarTipo(opcion)}>
              <Text style={[styles.opcionTexto, tipo === opcion && styles.opcionTextoActiva]}>
                {opcion === 'gasto' ? 'Gasto' : 'Ingreso'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.monto, { color: colorTipo }]}>
          {monto === '' ? '$0' : formatoCOP(Number(monto))}
        </Text>

        <View style={styles.chips}>
          {CATEGORIAS[tipo].map((nombre) => (
            <TouchableOpacity
              key={nombre}
              style={[styles.chip, categoria === nombre && { backgroundColor: colorTipo, borderColor: colorTipo }]}
              onPress={() => setCategoria(nombre)}>
              <Text style={[styles.chipTexto, categoria === nombre && styles.chipTextoActivo]}>
                {nombre}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.teclado}>
          {TECLAS.map((tecla) => (
            <TouchableOpacity key={tecla} style={styles.tecla} onPress={() => presionarTecla(tecla)}>
              <Text style={styles.teclaTexto}>{tecla}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          style={[styles.botonGuardar, { backgroundColor: colorTipo }, guardando && styles.botonDeshabilitado]}
          onPress={guardar}
          disabled={guardando}>
          <Text style={styles.botonGuardarTexto}>{guardando ? 'Guardando...' : 'Guardar'}</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fondo: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  hoja: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 32,
  },
  selector: {
    flexDirection: 'row',
    backgroundColor: '#EAEAED',
    borderRadius: 30,
    padding: 4,
  },
  opcion: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 30,
    alignItems: 'center',
  },
  opcionActiva: {
    backgroundColor: '#FFFFFF',
  },
  opcionTexto: {
    fontSize: 14,
    fontWeight: '600',
    color: '#85858C',
  },
  opcionTextoActiva: {
    color: '#1A1A1D',
  },
  monto: {
    fontSize: 34,
    fontWeight: '700',
    textAlign: 'center',
    marginVertical: 18,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
  },
  chip: {
    borderWidth: 1,
    borderColor: '#E1E1E5',
    borderRadius: 30,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  chipTexto: {
    fontSize: 13,
    color: '#1A1A1D',
  },
  chipTextoActivo: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  teclado: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 16,
  },
  tecla: {
    width: '33.33%',
    height: 52,
    justifyContent: 'center',
    alignItems: 'center',
  },
  teclaTexto: {
    fontSize: 22,
    fontWeight: '600',
    color: '#1A1A1D',
  },
  botonGuardar: {
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    marginTop: 12,
  },
  botonDeshabilitado: {
    opacity: 0.6,
  },
  botonGuardarTexto: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});