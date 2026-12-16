
import { useEffect, useMemo, useState } from 'react'
import { Search, Music2, Disc3 } from 'lucide-react'
import { Link } from 'react-router-dom'

import Sidebar from '../components/Sidebar'
import { carregarCatalogo, formatarGenero } from '../services/catalogoService'

import './Lancamentos.css'

function Lancamentos() {
  // Estados do componente
  const [busca, setBusca] = useState('')
  const [genero, setGenero] = useState('Todos')
  const [formato, setFormato] = useState('Todos')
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
          setErro(e.message || 'Não foi possível carregar os lançamentos.')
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

  // Obtém os gêneros disponíveis nos álbuns
  const generos = useMemo(() => {
    return ['Todos', ...new Set(
      albuns.map(a => a.genero).filter(Boolean)
    )]
  }, [albuns])

  // Obtém os formatos disponíveis
  const formatos = [
    ...new Set(albuns.flatMap(a => a.formatos))
  ]

  // Filtra e organiza os álbuns
  const filtrados = useMemo(() => {
    return albuns
      .filter(a =>
        `${a.titulo} ${a.nomeArtistas}`
          .toLowerCase()
          .includes(busca.toLowerCase()) &&
        (genero === 'Todos' || a.genero === genero) &&
        (formato === 'Todos' || a.formatos.includes(formato))
      )
      .sort((a, b) =>
        (b.dataMaisRecente || '').localeCompare(a.dataMaisRecente || '')
      )
  }, [albuns, busca, genero, formato])

  // Identifica o álbum com a data mais recente
  const destaque = [...albuns].sort((a, b) =>
    (b.dataMaisRecente || '').localeCompare(a.dataMaisRecente || '')
  )[0]

  return (
    <div className="lancamentos-layout">
      <Sidebar />

      <main className="lancamentos-content">

        {/* Cabeçalho */}
        <header className="lancamentos-header">
          <div>
            <span className="lancamentos-subtitle">
              NOVIDADES DO CATÁLOGO
            </span>

            <h1>Lançamentos</h1>

            <p>Álbuns e edições cadastrados no acervo SONORA.</p>
          </div>
        </header>

        {/* Álbum em destaque */}
        {destaque && !carregando && !erro && (
          <section className="lancamento-destaque">
            <div className="lancamento-destaque-info">
              <span className="lancamento-destaque-label">
                <Music2 size={14} />
                EDIÇÃO COM DATA MAIS RECENTE
              </span>

              <h2>{destaque.titulo}</h2>
              <p>{destaque.nomeArtistas}</p>

              <div className="lancamento-destaque-meta">
                <span>
                  {destaque.dataMaisRecente || 'Data não informada'}
                </span>

                <span>{formatarGenero(destaque.genero)}</span>
              </div>

              <Link
                to={`/albuns/${destaque.id}`}
                className="lancamento-destaque-link"
              >
                Ver detalhes
              </Link>
            </div>

            <div className="lancamento-destaque-capa capa-terracota">
              <span>SONORA</span>

              <div className="lancamento-destaque-vinil">
                <div />
              </div>
            </div>
          </section>
        )}

        {/* Filtros e busca */}
        <section className="lancamentos-filtros">

          <div className="lancamentos-busca">
            <Search size={19} />

            <input
              placeholder="Buscar lançamento ou artista..."
              value={busca}
              onChange={e => setBusca(e.target.value)}
            />
          </div>

          <select
            value={genero}
            onChange={e => setGenero(e.target.value)}
          >
            {generos.map(g => (
              <option key={g} value={g}>
                {g === 'Todos' ? 'Todos os gêneros' : formatarGenero(g)}
              </option>
            ))}
          </select>

          <select
            value={formato}
            onChange={e => setFormato(e.target.value)}
          >
            <option value="Todos">Todos os formatos</option>

            {formatos.map(f => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>

        </section>

        {/* Lista de álbuns */}
        <section className="lancamentos-lista">

          <div className="lancamentos-lista-heading">
            <div>
              <span>ACERVO REAL</span>
              <h2>Álbuns e edições cadastrados</h2>
            </div>

            <Disc3 size={23} />
          </div>

          {/* Estado de carregamento */}
          {carregando ? (
            <div className="lancamentos-vazio">
              <Disc3 size={35} />
              <h3>Carregando lançamentos...</h3>
            </div>

          ) : erro ? (

            /* Estado de erro */
            <div className="lancamentos-vazio">
              <h3>Não foi possível carregar os lançamentos</h3>
              <p>{erro}</p>
            </div>

          ) : filtrados.length ? (

            /* Exibição dos álbuns encontrados */
            <div className="lancamentos-grid">
              {filtrados.map((a, i) => (
                <Link
                  to={`/albuns/${a.id}`}
                  className="lancamento-card"
                  key={a.id}
                >
                  <div className={`lancamento-card-capa explore-cover-${i % 8 + 1}`}>
                    <span>SONORA</span>

                    <div className="lancamento-card-vinil">
                      <div />
                    </div>

                    <span className="lancamento-card-ano">
                      {a.dataMaisRecente || 'Data não informada'}
                    </span>
                  </div>

                  <div className="lancamento-card-info">
                    <span>{formatarGenero(a.genero)}</span>

                    <h3>{a.titulo}</h3>
                    <p>{a.nomeArtistas}</p>

                    <div className="lancamento-card-edicoes">
                      {a.edicoes.length}{' '}
                      {a.edicoes.length === 1
                        ? 'edição cadastrada'
                        : 'edições cadastradas'}
                    </div>
                  </div>
                </Link>
              ))}
            </div>

          ) : (

            /* Mensagem quando nenhum álbum é encontrado */
            <div className="lancamentos-vazio">
              <Disc3 size={35} />

              <h3>Nenhum lançamento encontrado</h3>

              <p>
                Não há álbuns cadastrados que correspondam aos filtros.
              </p>

              <button
                onClick={() => {
                  setBusca('')
                  setGenero('Todos')
                  setFormato('Todos')
                }}
              >
                Limpar filtros
              </button>
            </div>
          )}

        </section>
      </main>
    </div>
  )
}

export default Lancamentos
