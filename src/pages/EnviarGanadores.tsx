import { useState, type ReactNode } from 'react';

import { actividadesDemo, type Actividad } from '../models/actividades';
import {
  armarDatos,
  enviarGanadores,
  type EstadoEnvio,
} from '../controllers/abonos';
import type { Ganador } from '../models/abonos';

const textoEstado: Record<EstadoEnvio, [string, string]> = {
  pendiente: ['warning', 'Pendiente'],
  enviando: ['info', 'Enviando...'],
  ok: ['success', 'Enviado'],
  error: ['destructive', 'Error'],
};

interface AlertaProps {
  tipo: string;
  titulo: string;
  children?: ReactNode;
}

function Alerta({ tipo, titulo, children }: AlertaProps) {
  return (
    <div className={`alert ${tipo}`} role="status">
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="10" />
        <path d="M12 16v-4M12 8h.01" />
      </svg>

      <div>
        <b>{titulo}</b>
        {children}
      </div>
    </div>
  );
}

function EnviarGanadores() {
  const [actividades, setActividades] = useState<Actividad[]>(actividadesDemo);
  const [idActividad, setIdActividad] = useState('');
  const [posiciones, setPosiciones] = useState<Record<string, string>>({});
  const [estados, setEstados] = useState<Record<string, EstadoEnvio>>({});
  const [mensajes, setMensajes] = useState<Record<string, string>>({});
  const [mostrarConfirmar, setMostrarConfirmar] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<{
    titulo: string;
    detalle: string;
  } | null>(null);
  const [aviso, setAviso] = useState<{
    titulo: string;
    detalle: string;
  } | null>(null);

  const torneos = actividades.filter(
    (a) => a.tipo === 'Torneo' && a.estado === 'Finalizada',
  );

  const actividad = torneos.find((a) => a.id === idActividad) || torneos[0];

  const formatoFecha = (fecha: string) => fecha.split('-').reverse().join('/');

  const fechaHoraTexto = (a: Actividad) => `${formatoFecha(a.fecha)} ${a.fin}`;

  const llave = (habitacion: string) => `${actividad.id}-${habitacion}`;

  const estadoDe = (habitacion: string): EstadoEnvio =>
    actividad.enviado ? 'ok' : estados[llave(habitacion)] || 'pendiente';

  const actualizarActividad = (id: string, cambios: Partial<Actividad>) => {
    setActividades((prev) =>
      prev.map((a) => (a.id === id ? { ...a, ...cambios } : a)),
    );
  };

  const mostrarAviso = (titulo: string, detalle: string) => {
    setAviso({ titulo, detalle });

    setTimeout(() => setAviso(null), 5000);
  };

  const registrarResultados = () => {
    const ganadores: Ganador[] = actividad.participantes
      .filter((p) => p.asistio === true && posiciones[p.habitacion])
      .map((p) => ({
        habitacion: p.habitacion,
        nombre: p.nombre,
        posicion: Number(posiciones[p.habitacion]),
      }))
      .sort((x, y) => x.posicion - y.posicion);

    if (ganadores.length === 0) {
      setError({
        titulo: 'Falta un ganador',
        detalle: 'Selecciona el lugar de al menos un participante.',
      });

      return;
    }

    setError(null);

    actualizarActividad(actividad.id, { resultados: ganadores });

    mostrarAviso(
      'Resultados registrados',
      'Ya puedes enviarlos a Administración.',
    );
  };

  const handleEnviar = async () => {
    setMostrarConfirmar(false);
    setError(null);
    setEnviando(true);

    const resultados = actividad.resultados;
    const pendientes = (resultados || []).filter(
      (r) => estadoDe(r.habitacion) !== 'ok',
    );

    const ganadores: Ganador[] = pendientes.map((r) => ({
      habitacion: r.habitacion,
      nombre: r.nombre,
      posicion: r.posicion,
    }));

    const fallos = await enviarGanadores(
      actividad,
      ganadores,
      (clave, estado, mensaje) => {
        if (estado === 'enviando') {
          setEstados((prev) => ({
            ...prev,
            [clave]: 'enviando' as EstadoEnvio,
          }));
        } else if (estado === 'ok') {
          setEstados((prev) => ({ ...prev, [clave]: 'ok' as EstadoEnvio }));
        } else {
          setEstados((prev) => ({ ...prev, [clave]: 'error' as EstadoEnvio }));

          setMensajes((prev) => ({ ...prev, [clave]: mensaje || '' }));
        }
      },
    );

    setEnviando(false);

    if (fallos === 0) {
      actualizarActividad(actividad.id, { enviado: true });

      mostrarAviso(
        'Ganadores enviados',
        'Administración confirmó la recepción.',
      );
    } else {
      setError({
        titulo: 'Envío incompleto',
        detalle: `${fallos} de ${pendientes.length} no se pudieron enviar. Reintenta.`,
      });
    }
  };

  if (!actividad) {
    return (
      <main className="content">
        <div className="wrap">
          <h1>Enviar ganadores</h1>

          <div className="card empty">No hay torneos finalizados.</div>
        </div>
      </main>
    );
  }

  const resultados = actividad.resultados;
  const registrado = resultados !== undefined;
  const enviados = registrado
    ? resultados.filter((r) => estadoDe(r.habitacion) === 'ok').length
    : 0;

  const fallidos = registrado
    ? resultados.filter((r) => estadoDe(r.habitacion) === 'error').length
    : 0;

  return (
    <main className="content">
      <div className="wrap">
        <div className="row sp">
          <div>
            <h1>Enviar ganadores</h1>
            <p className="sub">
              SRA-4 y SRA-5 · Solo torneos finalizados; cada ganador debe haber
              asistido.
            </p>
          </div>

          {!registrado && (
            <button className="btn d" onClick={registrarResultados}>
              Registrar resultados
            </button>
          )}

          {registrado && !actividad.enviado && (
            <button
              className="btn d"
              disabled={enviando}
              onClick={() => setMostrarConfirmar(true)}
            >
              {enviando
                ? 'Enviando...'
                : fallidos > 0
                  ? 'Reintentar fallidos'
                  : 'Enviar a Administración'}
            </button>
          )}
        </div>

        <div className="f" style={{ maxWidth: 460 }}>
          <label htmlFor="actividad">Actividad</label>

          <select
            className="in"
            id="actividad"
            value={actividad.id}
            disabled={enviando}
            onChange={(e) => {
              setIdActividad(e.target.value);
              setError(null);
            }}
          >
            {torneos.map((a) => (
              <option key={a.id} value={a.id}>
                {a.id} · {a.nombre} · {formatoFecha(a.fecha)}
              </option>
            ))}
          </select>
        </div>

        <div className="row">
          <span className="b success">1 · Finalizada</span>
          <span className={`b ${registrado ? 'success' : 'warning'}`}>
            2 · Resultados {registrado ? 'registrados' : 'pendientes'}
          </span>
          <span className={`b ${actividad.enviado ? 'success' : 'neutral'}`}>
            3 · {actividad.enviado ? 'Enviado a Administración' : 'Sin enviar'}
          </span>
        </div>

        {error && (
          <Alerta tipo="destructive" titulo={error.titulo}>
            {error.detalle}
          </Alerta>
        )}

        {actividad.enviado && (
          <Alerta tipo="success" titulo="Enviado">
            Administración recibió las habitaciones ganadoras.
          </Alerta>
        )}

        {!actividad.enviado && registrado && enviados > 0 && (
          <Alerta tipo="warning" titulo="Envío parcial">
            {enviados} de {resultados.length} ganadores ya fueron recibidos;
            solo se reenviarán los pendientes.
          </Alerta>
        )}

        {registrado ? (
          <>
            <div className="card">
              <div className="tw">
                <table>
                  <thead>
                    <tr>
                      <th>Lugar</th>
                      <th>Número de habitación</th>
                      <th>Nombre del huésped</th>
                      <th>Tipo de concurso</th>
                      <th>Fecha y hora</th>
                      <th>Envío</th>
                      <th>Detalle</th>
                    </tr>
                  </thead>

                  <tbody>
                    {resultados.map((r) => (
                      <tr key={r.habitacion}>
                        <td className="mono">{r.posicion}.º</td>
                        <td className="mono">{r.habitacion}</td>
                        <td>{r.nombre}</td>
                        <td>{actividad.nombre}</td>
                        <td className="mono">{fechaHoraTexto(actividad)}</td>
                        <td>
                          <span
                            className={`b ${textoEstado[estadoDe(r.habitacion)][0]}`}
                          >
                            {textoEstado[estadoDe(r.habitacion)][1]}
                          </span>
                        </td>
                        <td className="sub">
                          {mensajes[`${actividad.id}-${r.habitacion}`]}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="foot">
                <span>{resultados.length} ganador(es)</span>
                <span className="mono">POST /api/cuentas/abonos</span>
              </div>
            </div>

            <details className="card" style={{ padding: 16 }}>
              <summary style={{ cursor: 'pointer', fontWeight: 500 }}>
                Ver el JSON que se envía (1 petición por ganador)
              </summary>

              <pre
                className="mono"
                style={{ margin: '12px 0 0', overflow: 'auto' }}
              >
                {JSON.stringify(armarDatos(actividad, resultados[0]), null, 2)}
              </pre>
            </details>
          </>
        ) : (
          <div className="card">
            <div className="tw">
              <table>
                <thead>
                  <tr>
                    <th>Número de habitación</th>
                    <th>Nombre del huésped</th>
                    <th>Tipo de concurso</th>
                    <th>Fecha y hora</th>
                    <th>Lugar</th>
                  </tr>
                </thead>

                <tbody>
                  {actividad.participantes
                    .filter((p) => p.asistio)
                    .map((p) => (
                      <tr key={p.habitacion}>
                        <td className="mono">{p.habitacion}</td>
                        <td>{p.nombre}</td>
                        <td>{actividad.nombre}</td>
                        <td className="mono">{fechaHoraTexto(actividad)}</td>
                        <td>
                          <select
                            className="in"
                            style={{ height: 30, width: 90, padding: '0 6px' }}
                            aria-label={`Lugar de ${p.nombre}`}
                            value={posiciones[p.habitacion] || '—'}
                            onChange={(e) =>
                              setPosiciones({
                                ...posiciones,
                                [p.habitacion]:
                                  e.target.value === '—' ? '' : e.target.value,
                              })
                            }
                          >
                            <option>—</option>
                            <option>1</option>
                            <option>2</option>
                            <option>3</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>

            <div className="foot">
              <span>Registra al menos un ganador.</span>
            </div>
          </div>
        )}

        {mostrarConfirmar && (
          <div className="ov-bg open">
            <div
              className="dlg"
              role="alertdialog"
              aria-labelledby="titulo-confirmar"
              style={{ maxWidth: 440 }}
            >
              <div>
                <h2 id="titulo-confirmar">
                  ¿Enviar ganadores a Administración?
                </h2>
                <p className="sub">
                  Se enviarán{' '}
                  {
                    (resultados || []).filter(
                      (r) => estadoDe(r.habitacion) !== 'ok',
                    ).length
                  }{' '}
                  habitaciones ganadoras de {actividad.id}. Esta acción no se
                  puede deshacer.
                </p>
              </div>

              <div className="row" style={{ justifyContent: 'flex-end' }}>
                <button
                  className="btn o"
                  onClick={() => setMostrarConfirmar(false)}
                >
                  Cancelar
                </button>
                <button className="btn d" onClick={handleEnviar}>
                  Enviar ganadores
                </button>
              </div>
            </div>
          </div>
        )}

        {aviso && (
          <div className="toast show" role="status">
            <div>
              <b>{aviso.titulo}</b>
              <span>{aviso.detalle}</span>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

export default EnviarGanadores;
