import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import EnviarGanadores from './pages/EnviarGanadores'

import './App.css'

function App() {

  return (

    <BrowserRouter>

      <Routes>

        <Route path='/' element={<Navigate to='/enviar-ganadores' />} />

        <Route path='/enviar-ganadores' element={<EnviarGanadores />} />

      </Routes>

    </BrowserRouter>

  )
}

export default App
