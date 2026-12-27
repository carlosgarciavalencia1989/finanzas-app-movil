import { URL_API } from '@/constants/api';
import { borrarToken, obtenerToken } from '@/services/sesion';

export class SesionVencidaError extends Error {}

export async function pedirConToken(ruta: string) {
  const token = await obtenerToken();

  if (token === null) {
    throw new SesionVencidaError();
  }

  const respuesta = await fetch(`${URL_API}${ruta}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (respuesta.status === 401) {
    await borrarToken();
    throw new SesionVencidaError();
  }

  if (!respuesta.ok) {
    throw new Error(`El servidor respondió ${respuesta.status}`);
  }

  return await respuesta.json();
}