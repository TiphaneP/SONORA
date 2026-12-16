import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Users, Mic2, Library, Settings,
  LogOut, Music2, MoreHorizontal, X
} from 'lucide-react'
import './AdminLayout.css'
import { encerrarSessao, obterUsuarioLogado } from '../services/authService'
import sonoraLogo from "../assets/logo1.png"

// Estrutura da área administrativa.
function AdminLayout() {
  const navigate = useNavigate()
  const usuario = obterUsuarioLogado()
  const [maisAberto, setMaisAberto] = useState(false)

  function sairDaConta() {
    encerrarSessao()
    navigate('/', { replace: true })
  }

  function fecharMais() {
    setMaisAberto(false)
  }

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <img src={sonoraLogo} alt="Logo SONORA" className="admin-brand-logo" />
          <div><strong>SONORA</strong><span>ADMINISTRAÇÃO</span></div>
        </div>

        <div className="admin-menu-label"></div>
        <nav className="admin-menu">
          <NavLink to="/admin" end><LayoutDashboard size={18} /> Visão geral</NavLink>
          <NavLink to="/admin/usuarios"><Users size={18} /> Usuários</NavLink>
          <NavLink to="/admin/artistas"><Mic2 size={18} /> Artistas</NavLink>
          <NavLink to="/admin/catalogo"><Music2 size={18} /> Catálogo musical</NavLink>
          <NavLink to="/admin/colecoes"><Library size={18} /> Coleções</NavLink>
          <NavLink to="/admin/configuracoes"><Settings size={18} /> Configurações</NavLink>
        </nav>

        <div className="admin-sidebar-footer">
          <button onClick={sairDaConta}><LogOut size={17} /> Sair da conta</button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <span>Painel administrativo</span>
          <span className="admin-profile"><span className="admin-avatar">{usuario?.primeiroNome?.charAt(0)?.toUpperCase() || 'A'}</span> {usuario?.primeiroNome || 'Administrador'}</span>
        </header>
        <section className="admin-content"><Outlet /></section>
      </main>

      <nav className="admin-mobile-nav" aria-label="Navegação administrativa">
        <NavLink to="/admin" end onClick={fecharMais}>
          <LayoutDashboard size={20} /><span>Início</span>
        </NavLink>
        <NavLink to="/admin/usuarios" onClick={fecharMais}>
          <Users size={20} /><span>Usuários</span>
        </NavLink>
        <NavLink to="/admin/artistas" onClick={fecharMais}>
          <Mic2 size={20} /><span>Artistas</span>
        </NavLink>
        <NavLink to="/admin/catalogo" onClick={fecharMais}>
          <Music2 size={20} /><span>Catálogo</span>
        </NavLink>
        <button type="button" className={maisAberto ? 'mais-ativo' : ''} onClick={() => setMaisAberto(!maisAberto)} aria-expanded={maisAberto}>
          {maisAberto ? <X size={20} /> : <MoreHorizontal size={20} />}
          <span>Mais</span>
        </button>
      </nav>

      {maisAberto && (
        <>
          <button className="admin-mobile-more-backdrop" aria-label="Fechar menu" onClick={fecharMais} />
          <div className="admin-mobile-more">
            <NavLink to="/admin/colecoes" onClick={fecharMais}><Library size={18} /> Coleções</NavLink>
            <NavLink to="/admin/configuracoes" onClick={fecharMais}><Settings size={18} /> Configurações</NavLink>
            <button type="button" onClick={sairDaConta}><LogOut size={18} /> Sair da conta</button>
          </div>
        </>
      )}
    </div>
  )
}

export default AdminLayout
