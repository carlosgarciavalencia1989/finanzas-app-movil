import { formatoCOP } from '@/utils/formato';

export type Presupuesto = {
  id: number;
  categoria: string;
  limite: number;
  gastado: number;
  porcentaje: number;
  estado: string;
};

export type Alerta = {
  tipo: 'roja' | 'ambar';
  mensaje: string;
};

export function colorPorPorcentaje(porcentaje: number) {
  if (porcentaje >= 100) {
    return '#D45F4D';
  }
  if (porcentaje >= 80) {
    return '#DD9F38';
  }
  return '#3E8C5C';
}

export function buscarAlerta(presupuestos: Presupuesto[]): Alerta | null {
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