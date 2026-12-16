
import { useEffect, useMemo, useState } from 'react'
import {
  Search,
  SlidersHorizontal,
  Disc3,
  Guitar,
  Mic2,
  Music2,
  AudioLines,
  Headphones,
  X
} from 'lucide-react'

import { Link } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import {
  carregarCatalogo,
  formatarGenero
} from '../services/catalogoService'

import './Explorar.css'

// Ícones utilizados nos filtros de gênero
const iconesGenero = [
  Disc3,
  Guitar,
  Mic2,
  Music2,
  AudioLines,
  Headphones
]

function Explorar() {

  // Estados do componente
  const [busca, setBusca] = useState('')
  const [generoSelecionado, setGeneroSelecionado] = useState('Todos')
  const [formatoSelecionado, setFormatoSelecionado] = useState('Todos')
  const [ordem, setOrdem] = useState('recentes')

  const [albuns, setAlbuns] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')

  // Carrega os álbuns do catálogo
  useEffect(() => {
    let ativo = true

    carregarCatalogo()
      .then(({ albuns }) => {
        if (ativo) {
          setAlbuns(albuns)
        }
      })
      .catch(e => {
        if (ativo) {
          setErro(e.message || 'Não foi possível carregar o catálogo.')
        }
      })
      .finally(() => {
        if (ativo) {
          setCarregando(false)
        }
      })

    return () => {
      ativo = false
    }
  }, [])

  // Obtém os gêneros disponíveis
  const generos = useMemo(() => {
    return [
      'Todos',
      ...new Set(albuns.map(a => a.genero).filter(Boolean))
    ]
  }, [albuns])

  // Obtém os formatos disponíveis
  const formatos = useMemo(() => {
    return [
      'Todos',
      ...new Set(albuns.flatMap(a => a.formatos))
    ]
  }, [albuns])

  // Aplica a busca, os filtros e a ordenação
  const filtrados = useMemo(() => {
    const termo = busca.trim().toLocaleLowerCase('pt-BR')

    const lista = albuns.filter(a =>
      `${a.titulo} ${a.nomeArtistas}`
        .toLocaleLowerCase('pt-BR')
        .includes(termo) &&
      (generoSelecionado === 'Todos' || a.genero === generoSelecionado) &&
      (formatoSelecionado === 'Todos' || a.formatos.includes(formatoSelecionado))
    )

    return [...lista].sort((a, b) =>
      ordem === 'titulo'
        ? a.titulo.localeCompare(b.titulo, 'pt-BR')
        : ordem === 'antigos'
          ? (a.dataMaisRecente || '').localeCompare(b.dataMaisRecente || '')
          : (b.dataMaisRecente || '').localeCompare(a.dataMaisRecente || '')
    )
  }, [albuns, busca, generoSelecionado, formatoSelecionado, ordem])

  // Limpa a busca e restaura os filtros
  function limpar() {
    setBusca('')
    setGeneroSelecionado('Todos')
    setFormatoSelecionado('Todos')
    setOrdem('recentes')
  }

  return (
    <div className="explore-container">
      <Sidebar />

      <main className="explore-content">

        {/* Cabeçalho da página */}
        <header className="explore-header">
          <div>
            <span className="page-eyebrow">
              DESCUBRA NOVOS SONS
            </span>

            <h1>Explore o catálogo</h1>

            <p>
              Encontre álbuns, artistas e diferentes gêneros musicais.
            </p>
          </div>
        </header>

        {/* Campo de busca */}
        <section className="explore-search-section">
          <div className="explore-search-box">
            <Search size={20} />

            <input
              type="search"
              value={busca}
              onChange={e => setBusca(e.target.value)}
              placeholder="Busque por álbum ou artista..."
            />

            {busca && (
              <button
                className="clear-search"
                onClick={() => setBusca('')}
              >
                <X size={17} />
              </button>
            )}
          </div>
        </section>

        {/* Filtros do catálogo */}
        <section className="explore-filters">

          <div className="explore-section-title">
            <div>
              <SlidersHorizontal size={18} />
              <h2>Filtrar catálogo</h2>
            </div>

            <button className="clear-filters" onClick={limpar}>
              Limpar filtros
            </button>
          </div>

          {/* Filtros por gênero */}
          <div className="genre-filters">
            {generos.map((g, i) => {
              const Icon = iconesGenero[i % iconesGenero.length]

              return (
                <button
                  key={g}
                  className={`genre-filter ${generoSelecionado === g ? 'selected' : ''}`}
                  onClick={() => setGeneroSelecionado(g)}
                >
                  <Icon size={17} />

                  <span>
                    {g === 'Todos' ? g : formatarGenero(g)}
                  </span>
                </button>
              )
            })}
          </div>

          {/* Filtros por formato e ordenação */}
          <div className="secondary-filters">

            <label>
              Formato

              <select
                value={formatoSelecionado}
                onChange={e => setFormatoSelecionado(e.target.value)}
              >
                {formatos.map(f => (
                  <option key={f} value={f}>
                    {f === 'Todos' ? 'Todos os formatos' : f}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Ordenar por

              <select
                value={ordem}
                onChange={e => setOrdem(e.target.value)}
              >
                <option value="recentes">Mais recentes</option>
                <option value="antigos">Mais antigos</option>
                <option value="titulo">Ordem alfabética</option>
              </select>
            </label>

          </div>
        </section>

        {/* Resultados do catálogo */}
        <section className="explore-results">

          <div className="explore-results-heading">
            <div>
              <h2>Álbuns do catálogo</h2>

              <p>
                {filtrados.length}{' '}
                {filtrados.length === 1
                  ? 'álbum encontrado'
                  : 'álbuns encontrados'}
              </p>
            </div>
          </div>

          {/* Verifica o estado da busca */}
          {carregando ? (

            <div className="explore-empty-state">
              <Disc3 size={38} />
              <h3>Carregando catálogo...</h3>
            </div>

          ) : erro ? (

            <div className="explore-empty-state">
              <h3>Não foi possível carregar o catálogo</h3>
              <p>{erro}</p>
            </div>

          ) : filtrados.length ? (

            /* Exibe os álbuns encontrados */
            <div className="explore-album-grid">
              {filtrados.map((a, i) => (
                <Link
                  to={`/albuns/${a.id}`}
                  className="explore-album-card"
                  key={a.id}
                >
                  <div className={`explore-album-cover explore-cover-${i % 8 + 1}`}>
                    <span className="explore-sonora-label">
                      SONORA
                    </span>

                    <div className="explore-vinyl">
                      <div className="explore-vinyl-center" />
                    </div>

                    <span className="album-format-tag">
                      {a.formatos.join(' / ') || 'Sem edição'}
                    </span>
                  </div>

                  <div className="explore-album-info">
                    <h3>{a.titulo}</h3>
                    <p>{a.nomeArtistas}</p>

                    <div className="explore-album-meta">
                      <span>
                        {a.ano || 'Ano não informado'}
                      </span>

                      <span>{formatarGenero(a.genero)}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>

          ) : (

            /* Mensagem quando nenhum álbum é encontrado */
            <div className="explore-empty-state">
              <Disc3 size={38} />

              <h3>Nenhum álbum encontrado</h3>

              <p>
                Tente mudar os termos da busca ou remover alguns filtros.
              </p>

              <button onClick={limpar}>
                Limpar busca e filtros
              </button>
            </div>
          )}

        </section>
      </main>
    </div>
  )
}

export default Explorar
