import { URL_API } from '@/constants/api';
import { borrarToken, obtenerToken } from '@/services/sesion';

export class SesionVencidaError extends Error {}

type Opciones = {
  method?: string;
  body?: unknown;
};

export async function pedirConToken(ruta: string, opciones: Opciones = {}) {
  const token = await obtenerToken();

  if (token === null) {
    throw new SesionVencidaError();
  }

  const respuesta = await fetch(`${URL_API}${ruta}`, {
    method: opciones.method ?? 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: opciones.body !== undefined ? JSON.stringify(opciones.body) : undefined,
  });

  if (respuesta.status === 401) {
    await borrarToken();
    throw new SesionVencidaError();
  }

  if (!respuesta.ok) {
    throw new Error(`El servidor respondió ${respuesta.status}`);
  }

  if (respuesta.status === 204) {
    return null;
  }

  return await respuesta.json();
}