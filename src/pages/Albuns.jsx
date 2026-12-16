
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Disc3 } from 'lucide-react'
import Sidebar from '../components/Sidebar'
import { albumService } from '../services/albumService'
import { edicaoService } from '../services/edicaoService'
import './Albuns.css'

function Albuns() {
  // ESTADOS DA PÁGINA
  const [albuns, setAlbuns] = useState([])
  const [busca, setBusca] = useState('')
  const [generoSelecionado, setGeneroSelecionado] = useState('Todos')
  const [formatoSelecionado, setFormatoSelecionado] = useState('Todos')
  const [ordenacao, setOrdenacao] = useState('titulo')
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')

  // CARREGAMENTO DOS ÁLBUNS E SUAS EDIÇÕES
  useEffect(() => {
    let ativo = true

    async function carregar() {
      try {
        const lista = await albumService.listar()

        const completos = await Promise.all(
          (Array.isArray(lista) ? lista : []).map(async (album) => {
            let edicoes = []

            try {
              edicoes = await edicaoService.listarPorAlbum(album.id)
            } catch {
              edicoes = []
            }

            return {
              ...album,
              edicoes: Array.isArray(edicoes) ? edicoes : []
            }
          })
        )

        if (ativo) setAlbuns(completos)
      } catch (e) {
        if (ativo) setErro(e.message || 'Não foi possível carregar os álbuns.')
      } finally {
        if (ativo) setCarregando(false)
      }
    }

    carregar()

    return () => {
      ativo = false
    }
  }, [])

  // LISTA DE GÊNEROS E FORMATOS DISPONÍVEIS
  const generos = useMemo(
    () => ['Todos', ...new Set(albuns.map((a) => a.genero).filter(Boolean))],
    [albuns]
  )

  const formatos = useMemo(
    () => [
      'Todos',
      ...new Set(
        albuns.flatMap((a) =>
          a.edicoes.map((e) => e.formato).filter(Boolean)
        )
      )
    ],
    [albuns]
  )

  // FILTRAGEM E ORDENAÇÃO DOS ÁLBUNS
  const albunsFiltrados = useMemo(() => {
    const termo = busca.trim().toLocaleLowerCase('pt-BR')

    return albuns.filter((album) => {
      const artistas = (album.artistas || [])
        .map((a) => a.nomeArtistico || '')
        .join(' ')

      return (
        `${album.titulo || ''} ${artistas}`
          .toLocaleLowerCase('pt-BR')
          .includes(termo) &&
        (generoSelecionado === 'Todos' ||
          album.genero === generoSelecionado) &&
        (formatoSelecionado === 'Todos' ||
          album.edicoes.some((e) => e.formato === formatoSelecionado))
      )
    }).sort((a, b) => {
      if (ordenacao === 'titulo') {
        return (a.titulo || '').localeCompare(b.titulo || '', 'pt-BR')
      }

      const dataA = a.edicoes
        .map((e) => e.dataLancamento || '')
        .sort()
        .at(-1) || ''

      const dataB = b.edicoes
        .map((e) => e.dataLancamento || '')
        .sort()
        .at(-1) || ''

      return ordenacao === 'anoMaisRecente'
        ? dataB.localeCompare(dataA)
        : dataA.localeCompare(dataB)
    })
  }, [albuns, busca, generoSelecionado, formatoSelecionado, ordenacao])

  return (
    <div className="albuns-layout">
      <Sidebar />

      <main className="albuns-content">

        {/* CABEÇALHO DA PÁGINA */}
        <header className="albuns-header">
          <div>
            <span className="albuns-subtitle">NOSSO CATÁLOGO</span>
            <h1>Álbuns</h1>
            <p>Explore as obras musicais e suas edições cadastradas.</p>
          </div>

          <div className="albuns-header-actions">
            <div className="albuns-total">
              <strong>{albunsFiltrados.length}</strong>
              <span>álbuns encontrados</span>
            </div>

            <Link to="/albuns/adicionar" className="albuns-adicionar-btn">
              <Plus size={17} />
              Adicionar álbum
            </Link>
          </div>
        </header>

        {/* BUSCA E FILTROS */}
        <section className="albuns-filtros">
          <div className="albuns-busca">
            <span>⌕</span>
            <input
              type="text"
              placeholder="Buscar álbum ou artista..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </div>

          <select
            value={generoSelecionado}
            onChange={(e) => setGeneroSelecionado(e.target.value)}
          >
            {generos.map((g) => (
              <option key={g} value={g}>
                {g === 'Todos' ? 'Todos os gêneros' : g}
              </option>
            ))}
          </select>

          <select
            value={formatoSelecionado}
            onChange={(e) => setFormatoSelecionado(e.target.value)}
          >
            {formatos.map((f) => (
              <option key={f} value={f}>
                {f === 'Todos' ? 'Todos os formatos' : f}
              </option>
            ))}
          </select>

          <select
            value={ordenacao}
            onChange={(e) => setOrdenacao(e.target.value)}
          >
            <option value="titulo">Ordem alfabética</option>
            <option value="anoMaisRecente">Mais recentes</option>
            <option value="anoMaisAntigo">Mais antigos</option>
          </select>
        </section>

        {/* LISTAGEM DOS ÁLBUNS */}
        <section className="albuns-grid">
          {carregando ? (
            <div className="albuns-vazio">
              <Disc3 size={35} />
              <h2>Carregando álbuns do catálogo...</h2>
            </div>
          ) : erro ? (
            <div className="albuns-vazio">
              <h2>Não foi possível carregar os álbuns</h2>
              <p>{erro}</p>
            </div>
          ) : albunsFiltrados.length ? (
            albunsFiltrados.map((album, indice) => {
              const artistas = (album.artistas || [])
                .map((a) => a.nomeArtistico)
                .filter(Boolean)

              const datas = album.edicoes
                .map((e) => e.dataLancamento)
                .filter(Boolean)
                .sort()

              const data = datas.at(-1)

              return (
                <Link
                  to={`/albuns/${album.id}`}
                  className="album-card-link"
                  key={album.id}
                >
                  <div className={`album-capa capa-sonora-${(indice % 5) + 1}`}>
                    <span>SONORA</span>

                    <div className="album-vinil">
                      <div className="album-vinil-centro" />
                    </div>
                  </div>

                  <div className="album-info">
                    <span className="album-genero">{album.genero}</span>
                    <h2>{album.titulo}</h2>

                    <p>
                      {artistas.length
                        ? artistas.join(', ')
                        : 'Artista não informado'}
                    </p>

                    <div className="album-detalhes">
                      <span>{data || 'Data não informada'}</span>
                      <span>{album.edicoes.length} edições</span>
                    </div>
                  </div>
                </Link>
              )
            })
          ) : (
            <div className="albuns-vazio">
              <h2>Nenhum álbum encontrado</h2>
              <p>Tente alterar os filtros ou realizar outra pesquisa.</p>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

export default Albuns
