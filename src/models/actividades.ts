import { z } from 'zod'

export const participanteSchema = z.object({
  h: z.string(),
  n: z.string(),
  a: z.boolean(),
})

export const resultadoSchema = z.object({
  h: z.string(),
  n: z.string(),
  pos: z.number().int().positive(),
})

export const actividadSchema = z.object({
  id: z.string(),
  n: z.string(),
  t: z.string(),
  d: z.string(),
  i: z.string(),
  f: z.string(),
  e: z.string(),
  P: z.array(participanteSchema),
  res: z.array(resultadoSchema).optional(),
  enviado: z.boolean().optional(),
})

export type Actividad = z.infer<typeof actividadSchema>
export type Resultado = z.infer<typeof resultadoSchema>

const actividadesDemoSchema = z.array(actividadSchema)

export const actividadesDemo: Actividad[] = actividadesDemoSchema.parse([
  {
    id: 'ACT-013',
    n: 'Noche de trivia',
    t: 'Torneo',
    d: '2026-11-17',
    i: '21:00',
    f: '23:00',
    e: 'Finalizada',
    P: [
      { h: 'H-204', n: 'Mariana Salcido Ruiz', a: true },
      { h: 'H-117', n: 'Jorge Valenzuela', a: true },
      { h: 'H-312', n: 'Ana Beltrán', a: true },
      { h: 'H-209', n: 'Luis Encinas', a: false },
      { h: 'H-405', n: 'Paola Duarte', a: true },
    ],
  },
  {
    id: 'ACT-012',
    n: 'Búsqueda del tesoro',
    t: 'Torneo',
    d: '2026-11-07',
    i: '11:00',
    f: '13:00',
    e: 'Finalizada',
    P: [
      { h: 'H-204', n: 'Mariana Salcido Ruiz', a: true },
      { h: 'H-117', n: 'Jorge Valenzuela', a: true },
    ],
    res: [
      { h: 'H-204', n: 'Mariana Salcido Ruiz', pos: 1 },
      { h: 'H-117', n: 'Jorge Valenzuela', pos: 2 },
    ],
    enviado: true,
  },
])
