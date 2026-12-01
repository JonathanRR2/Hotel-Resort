import { z } from 'zod';

export const participanteSchema = z.object({
  habitacion: z.string(),
  nombre: z.string(),
  asistio: z.boolean(),
});

export const resultadoSchema = z.object({
  habitacion: z.string(),
  nombre: z.string(),
  posicion: z.number().int().positive(),
});

export const actividadSchema = z.object({
  id: z.string(),
  nombre: z.string(),
  tipo: z.string(),
  fecha: z.string(),
  inicio: z.string(),
  fin: z.string,
  estado: z.string(),
  participantes: z.array(participanteSchema),
  resultados: z.array(resultadoSchema).optional(),
  enviado: z.boolean().optional(),
});

export type Actividad = z.infer<typeof actividadSchema>;
export type Resultado = z.infer<typeof resultadoSchema>;

const actividadesDemoSchema = z.array(actividadSchema);

export const actividadesDemo: Actividad[] = actividadesDemoSchema.parse([
  {
    id: 'ACT-013',
    nombre: 'Noche de trivia',
    tipo: 'Torneo',
    fecha: '2026-11-17',
    inicio: '21:00',
    fin: '23:00',
    estado: 'Finalizada',
    participantes: [
      { habitacion: 'H-204', nombre: 'Mariana Salcido Ruiz', asistio: true },
      { habitacion: 'H-117', nombre: 'Jorge Valenzuela', asistio: true },
      { habitacion: 'H-312', nombre: 'Ana Beltrán', asistio: true },
      { habitacion: 'H-209', nombre: 'Luis Encinas', asistio: false },
      { habitacion: 'H-405', nombre: 'Paola Duarte', asistio: true },
    ],
    enviado: true,
  },
  {
    id: 'ACT-012',
    nombre: 'Búsqueda del tesoro',
    tipo: 'Torneo',
    fecha: '2026-11-07',
    inicio: '11:00',
    fin: '13:00',
    estado: 'Finalizada',
    participantes: [
      { habitacion: 'H-204', nombre: 'Mariana Salcido Ruiz', asistio: true },
      { habitacion: 'H-117', nombre: 'Jorge Valenzuela', asistio: true },
    ],
    resultados: [
      { habitacion: 'H-204', nombre: 'Mariana Salcido Ruiz', posicion: 1 },
      { habitacion: 'H-117', nombre: 'Jorge Valenzuela', posicion: 2 },
    ],
  },
  {
    id: 'ACT-011',
    nombre: 'Torneo de ajedrez',
    tipo: 'Torneo',
    fecha: '2026-12-05',
    inicio: '18:00',
    fin: '20:00',
    estado: 'Finalizada',
    participantes: [
      { habitacion: 'H-101', nombre: 'Sofía Herrera', asistio: true },
      { habitacion: 'H-102', nombre: 'Diego Fuentes', asistio: true },
    ],
  },
  {
    id: 'ACT-010',
    nombre: 'Escape room hotel',
    tipo: 'Torneo',
    fecha: '2026-12-12',
    inicio: '19:00',
    fin: '22:00',
    estado: 'Finalizada',
    participantes: [
      { habitacion: 'H-301', nombre: 'Valentina Ríos', asistio: true },
      { habitacion: 'H-302', nombre: 'Carlos Mejía', asistio: false },
    ],
  },
  {
    id: 'ACT-008',
    nombre: 'Cata de vinos',
    tipo: 'Torneo',
    fecha: '2026-12-20',
    inicio: '20:00',
    fin: '23:00',
    estado: 'Finalizada',
    participantes: [
      { habitacion: 'H-401', nombre: 'Paula Salas', asistio: true },
      { habitacion: 'H-402', nombre: 'Miguel Ángel Rojas', asistio: false },
    ],
  },
  {
    id: 'ACT-007',
    nombre: 'Torneo de karaoke',
    tipo: 'Torneo',
    fecha: '2026-11-29',
    inicio: '21:00',
    fin: '23:30',
    estado: 'Finalizada',
    participantes: [
      { habitacion: 'H-501', nombre: 'Isabel Cruz', asistio: true },
      { habitacion: 'H-502', nombre: 'Fernando Peña', asistio: false },
    ],
  },
  {
    id: 'ACT-006',
    nombre: 'Bingo familiar',
    tipo: 'Torneo',
    fecha: '2026-12-27',
    inicio: '18:00',
    fin: '20:00',
    estado: 'Finalizada',
    participantes: [
      { habitacion: 'H-601', nombre: 'Renata Mena', asistio: true },
      { habitacion: 'H-602', nombre: 'José Luis Ortega', asistio: false },
    ],
  },
]);
