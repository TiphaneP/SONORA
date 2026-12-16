import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import {
  Home, Compass, Users, UserRound, Disc3, Music2, Heart,
  LogOut, MoreHorizontal, X
} from 'lucide-react'

import './Sidebar.css'
import sonoraVinil from '../assets/logo1.png'
import { encerrarSessao } from '../services/authService'

function Sidebar() {
  const [maisAberto, setMaisAberto] = useState(false)

  function fecharMais() {
    setMaisAberto(false)
  }

  function sairDaConta() {
    encerrarSessao()
    window.location.href = '/'
  }

  return (
    <>
      <aside className="sidebar">
        <div className="sidebar-logo">
          <img src={sonoraVinil} alt="Logo SONORA" className="sidebar-logo-image" />
          <div>
            <h2>SONORA</h2>
            <span>CATÁLOGO MUSICAL</span>
          </div>
        </div>

        <nav className="sidebar-menu">
          <NavLink to="/dashboard" className={({ isActive }) => isActive ? 'menu-item active' : 'menu-item'}>
            <Home size={18} /><span>Início</span>
          </NavLink>
          <NavLink to="/explorar" className={({ isActive }) => isActive ? 'menu-item active' : 'menu-item'}>
            <Compass size={18} /><span>Explorar</span>
          </NavLink>
          <NavLink to="/artistas" className={({ isActive }) => isActive ? 'menu-item active' : 'menu-item'}>
            <Users size={18} /><span>Artistas</span>
          </NavLink>
          <NavLink to="/albuns" className={({ isActive }) => isActive ? 'menu-item active' : 'menu-item'}>
            <Disc3 size={18} /><span>Álbuns</span>
          </NavLink>
          <NavLink to="/lancamentos" className={({ isActive }) => isActive ? 'menu-item active' : 'menu-item'}>
            <Music2 size={18} /><span>Lançamentos</span>
          </NavLink>
          <NavLink to="/comunidade" className={({ isActive }) => isActive ? 'menu-item active' : 'menu-item'}>
            <Users size={18} /><span>Comunidade</span>
          </NavLink>
          <NavLink to="/colecao" className={({ isActive }) => isActive ? 'menu-item active' : 'menu-item'}>
            <Heart size={18} /><span>Minha coleção</span>
          </NavLink>
          <NavLink to="/perfil" className={({ isActive }) => isActive ? 'menu-item active' : 'menu-item'}>
            <UserRound size={18} /><span>Meu perfil</span>
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          <button type="button" className="menu-item sidebar-logout" onClick={sairDaConta}>
            <LogOut size={18} /><span>Sair</span>
          </button>
        </div>
      </aside>

      <nav className="user-mobile-nav" aria-label="Navegação principal">
        <NavLink to="/dashboard" end>
          <Home size={20} /><span>Início</span>
        </NavLink>
        <NavLink to="/explorar">
          <Compass size={20} /><span>Explorar</span>
        </NavLink>
        <NavLink to="/albuns">
          <Disc3 size={20} /><span>Álbuns</span>
        </NavLink>
        <NavLink to="/colecao">
          <Heart size={20} /><span>Coleção</span>
        </NavLink>
        <button type="button" className={maisAberto ? 'mais-ativo' : ''} onClick={() => setMaisAberto(!maisAberto)} aria-expanded={maisAberto}>
          {maisAberto ? <X size={20} /> : <MoreHorizontal size={20} />}
          <span>Mais</span>
        </button>
      </nav>

      {maisAberto && (
        <>
          <button className="user-mobile-more-backdrop" aria-label="Fechar menu" onClick={fecharMais} />
          <div className="user-mobile-more">
            <NavLink to="/artistas" onClick={fecharMais}><Users size={18} /> Artistas</NavLink>
            <NavLink to="/lancamentos" onClick={fecharMais}><Music2 size={18} /> Lançamentos</NavLink>
            <NavLink to="/comunidade" onClick={fecharMais}><Users size={18} /> Comunidade</NavLink>
            <NavLink to="/perfil" onClick={fecharMais}><UserRound size={18} /> Meu perfil</NavLink>
            <button type="button" onClick={sairDaConta}><LogOut size={18} /> Sair</button>
          </div>
        </>
      )}
    </>
  )
}

export default Sidebar
