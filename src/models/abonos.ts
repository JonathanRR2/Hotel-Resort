import { z } from 'zod';

export const abonoSchema = z.object({
  numero_habitacion: z.string(),
  nombre_participante: z.string(),
  tipo_concurso: z.string(),
  posicion: z.number().int().positive(),
  fecha_hora: z.string(),
  folio_origen: z.string(),
  importe: z.string(),
});

export type Abono = z.infer<typeof abonoSchema>;

export interface Ganador {
  habitacion: string;
  nombre: string;
  posicion: number;
}
