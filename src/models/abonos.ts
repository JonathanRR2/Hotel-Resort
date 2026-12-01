import { z } from 'zod'

export const abonoSchema = z.object({
  numeroHabitacion: z.string(),
  nombreHuesped: z.string(),
  tipoConcurso: z.string(),
  posicionHuesped: z.number().int().positive(),
  fechaHora: z.string(),
})

export type Abono = z.infer<typeof abonoSchema>

export interface Ganador {
  h: string
  n: string
  pos: number
}
