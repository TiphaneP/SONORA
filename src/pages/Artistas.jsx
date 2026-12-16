import { useEffect, useMemo, useState } from 'react'
import { Search, Users, Disc3, Guitar, Mic2, Music2, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import { artistaService } from '../services/artistaService'
import { albumService } from '../services/albumService'
import './Artistas.css'

function Artistas() {
  const [busca, setBusca] = useState('')
  const [tipoSelecionado, setTipoSelecionado] = useState('Todos')
  const [ordem, setOrdem] = useState('alfabetica')
  const [artistas, setArtistas] = useState([])
  const [quantidadesAlbuns, setQuantidadesAlbuns] = useState({})
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')

  useEffect(() => {
    let ativo = true
    async function carregar() {
      try {
        const [listaArtistas, listaAlbuns] = await Promise.all([
          artistaService.listar(),
          albumService.listar(),
        ])
        const contagem = {}
        ;(Array.isArray(listaAlbuns) ? listaAlbuns : []).forEach((album) => {
          ;(album.artistas || []).forEach((artista) => {
            contagem[artista.id] = (contagem[artista.id] || 0) + 1
          })
        })
        if (ativo) {
          setArtistas(Array.isArray(listaArtistas) ? listaArtistas : [])
          setQuantidadesAlbuns(contagem)
        }
      } catch (e) {
        if (ativo) setErro(e.message || 'Não foi possível carregar os artistas.')
      } finally {
        if (ativo) setCarregando(false)
      }
    }
    carregar()
    return () => { ativo = false }
  }, [])

  const artistasFiltrados = useMemo(() => {
    const termo = busca.trim().toLocaleLowerCase('pt-BR')
    return artistas
      .filter((artista) => {
        const nome = (artista.nomeArtistico || '').toLocaleLowerCase('pt-BR')
        const tipo = artista.tipo || ''
        return nome.includes(termo) && (tipoSelecionado === 'Todos' || tipo === tipoSelecionado)
      })
      .sort((a, b) => {
        if (ordem === 'albuns') return (quantidadesAlbuns[b.id] || 0) - (quantidadesAlbuns[a.id] || 0)
        return (a.nomeArtistico || '').localeCompare(b.nomeArtistico || '', 'pt-BR')
      })
  }, [artistas, busca, tipoSelecionado, ordem, quantidadesAlbuns])

  function limparFiltros() {
    setBusca('')
    setTipoSelecionado('Todos')
    setOrdem('alfabetica')
  }

  return (
    <div className="artists-container">
      <Sidebar />
      <main className="artists-content">
        <header className="artists-header">
          <span className="artists-eyebrow">QUEM FAZ A MÚSICA</span>
          <h1>Artistas</h1>
          <p>Conheça os artistas registrados no catálogo SONORA.</p>
        </header>

        <section className="artists-search-section" aria-label="Pesquisa de artistas">
          <div className="artists-search-box">
            <Search size={20} />
            <input type="search" value={busca} onChange={(e) => setBusca(e.target.value)}
              placeholder="Busque pelo nome de um artista..." aria-label="Buscar artista pelo nome" />
            {busca && <button className="artists-clear-search" onClick={() => setBusca('')} aria-label="Limpar busca"><X size={17}/></button>}
          </div>
        </section>

        <section className="artists-filter-panel">
          <div className="artists-filter-heading">
            <div><Users size={18}/><h2>Filtrar artistas</h2></div>
            <button onClick={limparFiltros}>Limpar filtros</button>
          </div>
          <div className="artists-genre-filters">
            {[{nome:'Todos',icone:Users},{nome:'SOLO',icone:Mic2},{nome:'BANDA',icone:Guitar}].map(({nome,icone:Icone}) => (
              <button key={nome} className={`artists-genre-button ${tipoSelecionado === nome ? 'selected' : ''}`}
                onClick={() => setTipoSelecionado(nome)} aria-pressed={tipoSelecionado === nome}>
                <Icone size={17}/>{nome === 'Todos' ? 'Todos' : nome === 'SOLO' ? 'Artistas solo' : 'Bandas'}
              </button>
            ))}
          </div>
          <label className="artists-sort-control">
            <span>Ordenar por</span>
            <select value={ordem} onChange={(e) => setOrdem(e.target.value)}>
              <option value="alfabetica">Ordem alfabética</option>
              <option value="albuns">Maior número de álbuns</option>
            </select>
          </label>
        </section>

        <section className="artists-results-section">
          <div className="artists-results-heading">
            <div><h2>Artistas do catálogo</h2><p>{artistasFiltrados.length} {artistasFiltrados.length === 1 ? 'artista encontrado' : 'artistas encontrados'}</p></div>
          </div>
          {carregando ? <div className="artists-empty-state"><Disc3 size={34}/><h3>Carregando artistas...</h3></div>
            : erro ? <div className="artists-empty-state"><h3>Não foi possível carregar os artistas</h3><p>{erro}</p></div>
            : artistasFiltrados.length ? <div className="artists-grid">
              {artistasFiltrados.map((artista, indice) => {
                const nome = artista.nomeArtistico || 'Artista sem nome'
                const inicial = nome.charAt(0).toLocaleUpperCase('pt-BR')
                const quantidade = quantidadesAlbuns[artista.id] || 0
                return <Link to={`/artistas/${artista.id}`} className="artist-card" key={artista.id}>
                  <div className={`artist-avatar artist-avatar-${indice % 8}`}><span>{inicial}</span><div className="artist-avatar-record"><Disc3 size={24}/></div></div>
                  <div className="artist-card-info">
                    <span className="artist-genre-tag">{artista.tipo === 'BANDA' ? 'Banda' : 'Artista solo'}</span>
                    <h3>{nome}</h3>
                    <p>{quantidade} {quantidade === 1 ? 'álbum' : 'álbuns'} no catálogo</p>
                    {artista.nacionalidade && <p>{artista.nacionalidade}</p>}
                  </div>
                </Link>
              })}
            </div> : <div className="artists-empty-state"><Users size={34}/><h3>Nenhum artista encontrado</h3><p>Tente alterar sua busca ou os filtros.</p><button onClick={limparFiltros}>Limpar filtros</button></div>}
        </section>
      </main>
    </div>
  )
}
export default Artistas
