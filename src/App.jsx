import { useState } from 'react'
import './App.css'
import sonoraLogo from './assets/logo1.png'
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom'

import Dashboard from './pages/Dashboard'
import Explorar from './pages/Explorar'
import Artistas from './pages/Artistas'
import ArtistaDetalhes from './pages/ArtistaDetalhes'
import Albuns from './pages/Albuns'
import AlbumDetalhe from './pages/AlbumDetalhe'
import Lancamentos from './pages/Lancamentos'
import Colecao from './pages/Colecao'
import AdicionarAlbum from './pages/AdicionarAlbum'
import Perfil from './pages/Perfil'
import Comunidade from './pages/Comunidade'
import ColecaoPublica from './pages/ColecaoPublica'

import AdminLayout from './admin/AdminLayout'
import AdminDashboard from './admin/pages/AdminDashboard'
import AdminUsuarios from './admin/pages/AdminUsuarios'
import AdminArtistas from './admin/pages/AdminArtistas'
import AdminCatalogo from './admin/pages/AdminCatalogo'
import AdminColecoes from './admin/pages/AdminColecoes'
import AdminConfiguracoes from './admin/pages/AdminConfiguracoes'

import { autenticarUsuario, obterUsuarioLogado } from './services/authService'

// Impede que alguém acesse páginas internas sem realizar o login.
function RotaProtegida({ children, apenasAdministrador = false }) {
  const usuario = obterUsuarioLogado()

  if (!usuario) {
    return <Navigate to="/" replace />
  }

  if (apenasAdministrador && usuario.role !== 'ADMIN') {
    return <Navigate to="/dashboard" replace />
  }

  if (!apenasAdministrador && usuario.role === 'ADMIN') {
    return <Navigate to="/admin" replace />
  }

  return children
}

// Tela de entrada: valida as credenciais diretamente no backend.
function LoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [lembrar, setLembrar] = useState(false)
  const [carregando, setCarregando] = useState(false)
  const [mensagemErro, setMensagemErro] = useState('')

  async function realizarLogin(event) {
    event.preventDefault()
    setMensagemErro('')
    setCarregando(true)

    try {
      const usuario = await autenticarUsuario(email.trim(), senha, lembrar)

      // O campo "role" é retornado pelo backend: ADMIN ou USUARIO.
      if (usuario.role === 'ADMIN') {
        navigate('/admin', { replace: true })
      } else {
        navigate('/dashboard', { replace: true })
      }
    } catch (erro) {
      setMensagemErro(erro.message || 'Não foi possível realizar o login.')
    } finally {
      setCarregando(false)
    }
  }

  return (
    <main className="login-container">
      <section className="login-image" aria-label="Identidade visual SONORA" />

      <section className="login-content">
        <div className="login-box">
          <div className="logo">
            <img src={sonoraLogo} alt="SONORA - Catálogo Musical" className="sonora-logo" />
            <h1>SONORA</h1>
            <span>CATÁLOGO MUSICAL</span>
          </div>

          <h2>Acesse sua conta</h2>

          <form onSubmit={realizarLogin}>
            <label htmlFor="login-email">E-mail</label>
            <input
              id="login-email"
              type="email"
              placeholder="Digite seu e-mail"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
            />

            <label htmlFor="login-senha">Senha</label>
            <input
              id="login-senha"
              type="password"
              placeholder="Digite sua senha"
              value={senha}
              onChange={(event) => setSenha(event.target.value)}
              autoComplete="current-password"
              required
            />

            <div className="login-options">
              <label className="login-remember">
                <input
                  type="checkbox"
                  checked={lembrar}
                  onChange={(event) => setLembrar(event.target.checked)}
                />
                Lembrar de mim
              </label>
            </div>

            {mensagemErro && (
              <p className="login-error" role="alert">{mensagemErro}</p>
            )}

            <button type="submit" disabled={carregando}>
              {carregando ? 'Entrando...' : 'Entrar'}
            </button>
          </form>

          <p className="login-register-note">
            A criação de contas é realizada pelo fluxo de cadastro disponibilizado pelo sistema.
          </p>
        </div>
      </section>
    </main>
  )
}

function RedirecionarUsuarioLogado() {
  const usuario = obterUsuarioLogado()

  if (!usuario) return <LoginPage />

  return <Navigate to={usuario.role === 'ADMIN' ? '/admin' : '/dashboard'} replace />
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<RedirecionarUsuarioLogado />} />

      <Route path="/dashboard" element={<RotaProtegida><Dashboard /></RotaProtegida>} />
      <Route path="/explorar" element={<RotaProtegida><Explorar /></RotaProtegida>} />
      <Route path="/artistas" element={<RotaProtegida><Artistas /></RotaProtegida>} />
      <Route path="/artistas/:id" element={<RotaProtegida><ArtistaDetalhes /></RotaProtegida>} />
      <Route path="/albuns" element={<RotaProtegida><Albuns /></RotaProtegida>} />
      <Route path="/albuns/adicionar" element={<RotaProtegida><AdicionarAlbum /></RotaProtegida>} />
      <Route path="/albuns/:id" element={<RotaProtegida><AlbumDetalhe /></RotaProtegida>} />
      <Route path="/lancamentos" element={<RotaProtegida><Lancamentos /></RotaProtegida>} />
      <Route path="/colecao" element={<RotaProtegida><Colecao /></RotaProtegida>} />
      <Route path="/perfil" element={<RotaProtegida><Perfil /></RotaProtegida>} />
      <Route path="/comunidade" element={<RotaProtegida><Comunidade /></RotaProtegida>} />
      <Route path="/colecao-publica/:id" element={<RotaProtegida><ColecaoPublica /></RotaProtegida>} />

      <Route path="/admin" element={<RotaProtegida apenasAdministrador><AdminLayout /></RotaProtegida>}>
        <Route index element={<AdminDashboard />} />
        <Route path="usuarios" element={<AdminUsuarios />} />
        <Route path="artistas" element={<AdminArtistas />} />
        <Route path="catalogo" element={<AdminCatalogo />} />
        <Route path="colecoes" element={<AdminColecoes />} />
        <Route path="configuracoes" element={<AdminConfiguracoes />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
