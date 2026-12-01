import { abonoSchema } from '../models/abonos';
import type { Abono, Ganador } from '../models/abonos';
import type { Actividad } from '../models/actividades';

export const API = '';

// Zona horaria usada por la API para el campo fecha_hora (ej. "2026-11-20T18:00:00-07:00")
const ZONA_HORARIA = '-07:00';

export type EstadoEnvio = 'pendiente' | 'enviando' | 'ok' | 'error';

export const llave = (actividadId: string, habitacion: string) =>
  `${actividadId}-${habitacion}`;

// Cuerpo que recibe la API (un abono por ganador)
export function armarDatos(actividad: Actividad, ganador: Ganador): Abono {
  const datos: Abono = {
    numero_habitacion: ganador.habitacion,
    nombre_participante: ganador.nombre,
    tipo_concurso: actividad.nombre,
    posicion: ganador.posicion,
    fecha_hora: `${actividad.fecha}T${actividad.fin}:00${ZONA_HORARIA}`,
    folio_origen: actividad.folio_origen,
    importe: actividad.importe,
  };

  const validacion = abonoSchema.safeParse(datos);

  if (!validacion.success) {
    throw new Error('Payload de abono inválido');
  }

  return validacion.data;
}

export async function enviarAbono(
  actividad: Actividad,
  ganador: Ganador,
): Promise<void> {
  const datos = armarDatos(actividad, ganador);


  const response = await fetch(`${API}/api/cuentas/abonos`, {
    method: 'POST',
    headers: {
      accept: '*/*',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(datos),
  });

  if (!response.ok) {
    throw new Error(`Error ${response.status}`);
  }
}

export async function enviarGanadores(
  actividad: Actividad,
  ganadores: Ganador[],
  onEstado: (
    llave: string,
    estado: 'enviando' | 'ok' | 'error',
    mensaje?: string,
  ) => void,
): Promise<number> {
  let fallos = 0;

  for (const ganador of ganadores) {
    const clave = llave(actividad.id, ganador.habitacion);

    onEstado(clave, 'enviando');

    try {
      await enviarAbono(actividad, ganador);

      onEstado(clave, 'ok');
    } catch (e) {
      fallos++;

      onEstado(clave, 'error', e instanceof Error ? e.message : String(e));
    }
  }

  return fallos;
}
