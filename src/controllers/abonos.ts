import { abonoSchema } from '../models/abonos'
import type { Abono, Ganador } from '../models/abonos'
import type { Actividad } from '../models/actividades'

export const API = 'https://URL-DE-LA-API-DE-E4'
export const usarAPI = false

export type EstadoEnvio = 'pendiente' | 'enviando' | 'ok' | 'error'

export const llave = (actividadId: string, habitacion: string) => `${actividadId}-${habitacion}`

// Cuerpo que recibe la API (un abono por ganador)
export function armarDatos(actividad: Actividad, ganador: Ganador): Abono {
  const datos: Abono = {
    numeroHabitacion: ganador.h,
    nombreHuesped: ganador.n,
    tipoConcurso: actividad.n,
    posicionHuesped: ganador.pos,
    fechaHora: `${actividad.d}T${actividad.f}:00`,
  }

  const validacion = abonoSchema.safeParse(datos)

  if (!validacion.success) {
    throw new Error('Payload de abono inválido')
  }

  return validacion.data
}

export async function enviarAbono(actividad: Actividad, ganador: Ganador): Promise<void> {
  const datos = armarDatos(actividad, ganador)

  // Mientras no tengamos la API, el envío se simula
  if (!usarAPI) {
    await new Promise((resolver) => setTimeout(resolver, 600))

    console.log('Abono simulado:', datos)

    return
  }

  const response = await fetch(`${API}/api/cuentas/abonos`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(datos),
  })

  if (!response.ok) {
    throw new Error(`Error ${response.status}`)
  }
}

export async function enviarGanadores(
  actividad: Actividad,
  ganadores: Ganador[],
  onEstado: (llave: string, estado: 'enviando' | 'ok' | 'error', mensaje?: string) => void,
): Promise<number> {
  let fallos = 0

  for (const ganador of ganadores) {
    const clave = llave(actividad.id, ganador.h)

    onEstado(clave, 'enviando')

    try {
      await enviarAbono(actividad, ganador)

      onEstado(clave, 'ok')

    } catch (e) {
      fallos++

      onEstado(clave, 'error', e instanceof Error ? e.message : String(e))
    }
  }

  return fallos
}
