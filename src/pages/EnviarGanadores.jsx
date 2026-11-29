import { useState } from 'react'

// Datos de ejemplo. Después vendrán del sistema de actividades.
const actividadesDemo = [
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
      { h: 'H-405', n: 'Paola Duarte', a: true }
    ]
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
      { h: 'H-117', n: 'Jorge Valenzuela', a: true }
    ],
    res: [
      { h: 'H-204', n: 'Mariana Salcido Ruiz', pos: 1 },
      { h: 'H-117', n: 'Jorge Valenzuela', pos: 2 }
    ],
    enviado: true
  }
]

const textoEstado = {
  pendiente: ['warning', 'Pendiente'],
  enviando: ['info', 'Enviando...'],
  ok: ['success', 'Enviado'],
  error: ['destructive', 'Error']
}

function Alerta({ tipo, titulo, children }) {

  return (

    <div className={`alert ${tipo}`} role='status'>

      <svg width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
        <circle cx='12' cy='12' r='10' />
        <path d='M12 16v-4M12 8h.01' />
      </svg>

      <div>
        <b>{titulo}</b>
        {children}
      </div>

    </div>

  )
}

function EnviarGanadores() {

  // API #5 · RegAbono (E4 - GEC): POST /api/cuentas/abonos
  // Cuando nos den acceso: 1) pon la URL real en API  2) cambia usarAPI a true
  const API = 'https://URL-DE-LA-API-DE-E4'
  const usarAPI = false

  const [actividades, setActividades] = useState(actividadesDemo)
  const [idActividad, setIdActividad] = useState('')
  const [posiciones, setPosiciones] = useState({})
  const [estados, setEstados] = useState({})
  const [mensajes, setMensajes] = useState({})
  const [mostrarConfirmar, setMostrarConfirmar] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState(null)
  const [aviso, setAviso] = useState(null)

  const torneos = actividades.filter(
    (a) => a.t === 'Torneo' && a.e === 'Finalizada'
  )

  const actividad = torneos.find((a) => a.id === idActividad) || torneos[0]

  const formatoFecha = (fecha) => fecha.split('-').reverse().join('/')

  // Fecha y hora del concurso (fecha + hora de término), formato ISO para la API
  const fechaHoraDe = (a) => `${a.d}T${a.f}:00`

  // Lo mismo, pero para mostrarlo en pantalla
  const fechaHoraTexto = (a) => `${formatoFecha(a.d)} ${a.f}`

  const llave = (habitacion) => `${actividad.id}-${habitacion}`

  const estadoDe = (habitacion) =>
    actividad.enviado ? 'ok' : estados[llave(habitacion)] || 'pendiente'

  const actualizarActividad = (id, cambios) => {

    setActividades((prev) =>
      prev.map((a) => (a.id === id ? { ...a, ...cambios } : a))
    )
  }

  const mostrarAviso = (titulo, detalle) => {

    setAviso({ titulo, detalle })

    setTimeout(() => setAviso(null), 5000)
  }

  // Cuerpo que recibe la API (un abono por ganador)
  const armarDatos = (ganador) => ({
    numeroHabitacion: ganador.h,
    nombreHuesped: ganador.n,
    tipoConcurso: actividad.n,
    posicionHuesped: ganador.pos,
    fechaHora: fechaHoraDe(actividad)
  })

  const registrarResultados = () => {

    const ganadores = actividad.P
      .filter((p) => p.a === true && posiciones[p.h])
      .map((p) => ({ h: p.h, n: p.n, pos: Number(posiciones[p.h]) }))
      .sort((x, y) => x.pos - y.pos)

    if (ganadores.length === 0) {

      setError({
        titulo: 'Falta un ganador',
        detalle: 'Selecciona el lugar de al menos un participante.'
      })

      return
    }

    setError(null)

    actualizarActividad(actividad.id, { res: ganadores })

    mostrarAviso('Resultados registrados', 'Ya puedes enviarlos a Administración.')
  }

  const enviarAbono = async (ganador) => {

    const datos = armarDatos(ganador)

    // Mientras no tengamos la API, el envío se simula
    if (!usarAPI) {

      await new Promise((resolver) => setTimeout(resolver, 600))

      console.log('Abono simulado:', datos)

      return
    }

    const response = await fetch(`${API}/api/cuentas/abonos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(datos)
    })

    if (!response.ok) {
      throw new Error(`Error ${response.status}`)
    }
  }

  const enviarGanadores = async () => {

    setMostrarConfirmar(false)
    setError(null)
    setEnviando(true)

    const pendientes = actividad.res.filter((r) => estadoDe(r.h) !== 'ok')

    let fallos = 0

    for (const ganador of pendientes) {

      setEstados((prev) => ({ ...prev, [llave(ganador.h)]: 'enviando' }))

      try {

        await enviarAbono(ganador)

        setEstados((prev) => ({ ...prev, [llave(ganador.h)]: 'ok' }))

      } catch (e) {

        fallos++

        setEstados((prev) => ({ ...prev, [llave(ganador.h)]: 'error' }))

        setMensajes((prev) => ({ ...prev, [llave(ganador.h)]: e.message }))
      }
    }

    setEnviando(false)

    if (fallos === 0) {

      actualizarActividad(actividad.id, { enviado: true })

      mostrarAviso('Ganadores enviados', 'Administración confirmó la recepción.')

    } else {

      setError({
        titulo: 'Envío incompleto',
        detalle: `${fallos} de ${pendientes.length} no se pudieron enviar. Reintenta.`
      })
    }
  }

  if (!actividad) {

    return (

      <main className='content'>

        <div className='wrap'>

          <h1>Enviar ganadores</h1>

          <div className='card empty'>No hay torneos finalizados.</div>

        </div>

      </main>

    )
  }

  const registrado = !!actividad.res

  const enviados = registrado
    ? actividad.res.filter((r) => estadoDe(r.h) === 'ok').length
    : 0

  const fallidos = registrado
    ? actividad.res.filter((r) => estadoDe(r.h) === 'error').length
    : 0

  return (

    <main className='content'>

      <div className='wrap'>

        <div className='row sp'>

          <div>
            <h1>Enviar ganadores</h1>
            <p className='sub'>SRA-4 y SRA-5 · Solo torneos finalizados; cada ganador debe haber asistido.</p>
          </div>

          {
            !registrado && (
              <button className='btn d' onClick={registrarResultados}>
                Registrar resultados
              </button>
            )
          }

          {
            registrado && !actividad.enviado && (
              <button
                className='btn d'
                disabled={enviando}
                onClick={() => setMostrarConfirmar(true)}
              >
                {enviando ? 'Enviando...' : fallidos > 0 ? 'Reintentar fallidos' : 'Enviar a Administración'}
              </button>
            )
          }

        </div>

        {
          !usarAPI && (
            <Alerta tipo='warning' titulo='Modo simulado'>
              La API de cuentas aún no está disponible: los envíos no salen de esta pantalla.
            </Alerta>
          )
        }

        <div className='f' style={{ maxWidth: 460 }}>

          <label htmlFor='actividad'>Actividad</label>

          <select
            className='in'
            id='actividad'
            value={actividad.id}
            disabled={enviando}
            onChange={(e) => {
              setIdActividad(e.target.value)
              setError(null)
            }}
          >
            {
              torneos.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.id} · {a.n} · {formatoFecha(a.d)}
                </option>
              ))
            }
          </select>

        </div>

        <div className='row'>
          <span className='b success'>1 · Finalizada</span>
          <span className={`b ${registrado ? 'success' : 'warning'}`}>
            2 · Resultados {registrado ? 'registrados' : 'pendientes'}
          </span>
          <span className={`b ${actividad.enviado ? 'success' : 'neutral'}`}>
            3 · {actividad.enviado ? 'Enviado a Administración' : 'Sin enviar'}
          </span>
        </div>

        {
          error && (
            <Alerta tipo='destructive' titulo={error.titulo}>{error.detalle}</Alerta>
          )
        }

        {
          actividad.enviado && (
            <Alerta tipo='success' titulo='Enviado'>
              Administración recibió las habitaciones ganadoras.
            </Alerta>
          )
        }

        {
          !actividad.enviado && registrado && enviados > 0 && (
            <Alerta tipo='warning' titulo='Envío parcial'>
              {enviados} de {actividad.res.length} ganadores ya fueron recibidos; solo se reenviarán los pendientes.
            </Alerta>
          )
        }

        {
          registrado ? (

            <>

              <div className='card'>

                <div className='tw'>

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
                      {
                        actividad.res.map((r) => (

                          <tr key={r.h}>
                            <td className='mono'>{r.pos}.º</td>
                            <td className='mono'>{r.h}</td>
                            <td>{r.n}</td>
                            <td>{actividad.n}</td>
                            <td className='mono'>{fechaHoraTexto(actividad)}</td>
                            <td>
                              <span className={`b ${textoEstado[estadoDe(r.h)][0]}`}>
                                {textoEstado[estadoDe(r.h)][1]}
                              </span>
                            </td>
                            <td className='sub'>{mensajes[llave(r.h)]}</td>
                          </tr>

                        ))
                      }
                    </tbody>

                  </table>

                </div>

                <div className='foot'>
                  <span>{actividad.res.length} ganador(es)</span>
                  <span className='mono'>POST /api/cuentas/abonos</span>
                </div>

              </div>

              <details className='card' style={{ padding: 16 }}>

                <summary style={{ cursor: 'pointer', fontWeight: 500 }}>
                  Ver el JSON que se envía (1 petición por ganador)
                </summary>

                <pre className='mono' style={{ margin: '12px 0 0', overflow: 'auto' }}>
                  {JSON.stringify(armarDatos(actividad.res[0]), null, 2)}
                </pre>

              </details>

            </>

          ) : (

            <div className='card'>

              <div className='tw'>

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
                    {
                      actividad.P.filter((p) => p.a).map((p) => (

                        <tr key={p.h}>
                          <td className='mono'>{p.h}</td>
                          <td>{p.n}</td>
                          <td>{actividad.n}</td>
                          <td className='mono'>{fechaHoraTexto(actividad)}</td>
                          <td>
                            <select
                              className='in'
                              style={{ height: 30, width: 90, padding: '0 6px' }}
                              aria-label={`Lugar de ${p.n}`}
                              value={posiciones[p.h] || '—'}
                              onChange={(e) =>
                                setPosiciones({
                                  ...posiciones,
                                  [p.h]: e.target.value === '—' ? '' : e.target.value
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

                      ))
                    }
                  </tbody>

                </table>

              </div>

              <div className='foot'>
                <span>Registra al menos un ganador.</span>
              </div>

            </div>

          )
        }

        {
          mostrarConfirmar && (

            <div className='ov-bg open'>

              <div className='dlg' role='alertdialog' aria-labelledby='titulo-confirmar' style={{ maxWidth: 440 }}>

                <div>
                  <h2 id='titulo-confirmar'>¿Enviar ganadores a Administración?</h2>
                  <p className='sub'>
                    Se enviarán {actividad.res.filter((r) => estadoDe(r.h) !== 'ok').length} habitaciones ganadoras de {actividad.id}. Esta acción no se puede deshacer.
                  </p>
                </div>

                <div className='row' style={{ justifyContent: 'flex-end' }}>
                  <button className='btn o' onClick={() => setMostrarConfirmar(false)}>
                    Cancelar
                  </button>
                  <button className='btn d' onClick={enviarGanadores}>
                    Enviar ganadores
                  </button>
                </div>

              </div>

            </div>

          )
        }

        {
          aviso && (

            <div className='toast show' role='status'>

              <div>
                <b>{aviso.titulo}</b>
                <span>{aviso.detalle}</span>
              </div>

            </div>

          )
        }

      </div>

    </main>

  )
}

export default EnviarGanadores
