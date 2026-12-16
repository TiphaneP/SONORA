import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Plus, Music2, Disc3, ArrowLeft, Heart } from 'lucide-react'
import Sidebar from '../components/Sidebar'
import { albumService } from '../services/albumService'
import { edicaoService } from '../services/edicaoService'
import { faixaService } from '../services/faixaService'
import { colecaoService } from '../services/colecaoService'
import { obterUsuarioLogado } from '../services/authService'
import './AlbumDetalhe.css'

function converterDuracaoParaSegundos(valor) {
  const partes = valor.trim().split(':')
  if (partes.length !== 2 && partes.length !== 3) {
    throw new Error('Informe a duração no formato MM:SS ou HH:MM:SS. Exemplo: 03:25.')
  }
  if (partes.some((parte) => !/^\d+$/.test(parte))) {
    throw new Error('A duração deve conter apenas números no formato MM:SS ou HH:MM:SS.')
  }
  const numeros = partes.map(Number)
  const segundos = partes.length === 3
    ? numeros[0] * 3600 + numeros[1] * 60 + numeros[2]
    : numeros[0] * 60 + numeros[1]
  if (segundos <= 0 || (partes.length === 3 && (numeros[1] > 59 || numeros[2] > 59)) || (partes.length === 2 && numeros[1] > 59)) {
    throw new Error('Informe uma duração válida. Exemplo: 03:25 ou 00:03:25.')
  }
  return segundos
}

function formatarDuracao(faixa) {
  if (faixa.duracaoFormatada) return faixa.duracaoFormatada
  const total = Number(faixa.duracaoSegundos ?? faixa.duracao)
  if (!Number.isFinite(total) || total < 0) return ''
  const minutos = Math.floor(total / 60)
  const segundos = total % 60
  return `${String(minutos).padStart(2, '0')}:${String(segundos).padStart(2, '0')}`
}

function formatarData(data) {
  if (!data) return 'Data não informada'
  const valor = String(data).slice(0, 10)
  const partes = valor.split('-')
  return partes.length === 3 ? `${partes[2]}/${partes[1]}/${partes[0]}` : valor
}

function AlbumDetalhe() {
  const { id } = useParams()
  const [album, setAlbum] = useState(null)
  const [edicoes, setEdicoes] = useState([])
  const [faixasPorEdicao, setFaixasPorEdicao] = useState({})
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [mensagem, setMensagem] = useState('')
  const [mostrarFormularioEdicao, setMostrarFormularioEdicao] = useState(false)
  const [formato, setFormato] = useState('Vinil')
  const [numeroEdicao, setNumeroEdicao] = useState('1')
  const [gravadora, setGravadora] = useState('')
  const [dataLancamento, setDataLancamento] = useState('')
  const [edicaoAberta, setEdicaoAberta] = useState(null)
  const [tituloFaixa, setTituloFaixa] = useState('')
  const [ordemFaixa, setOrdemFaixa] = useState('1')
  const [duracao, setDuracao] = useState('')
  const [colecoesUsuario, setColecoesUsuario] = useState([])
  const [colecaoSelecionada, setColecaoSelecionada] = useState('')
  const [adicionandoColecao, setAdicionandoColecao] = useState(false)

  async function carregarDetalhes() {
    setCarregando(true)
    setErro('')
    try {
      const lista = await albumService.listar()
      const encontrado = (Array.isArray(lista) ? lista : []).find((item) => Number(item.id) === Number(id))
      if (!encontrado) {
        setAlbum(null)
        setEdicoes([])
        return
      }

      const listaEdicoes = await edicaoService.listarPorAlbum(encontrado.id)
      const edicoesApi = Array.isArray(listaEdicoes) ? listaEdicoes : []
      const faixasEntries = await Promise.all(edicoesApi.map(async (edicao) => {
        try {
          const tracks = await faixaService.listarTracklist(encontrado.id, edicao.numeroEdicao)
          return [edicao.numeroEdicao, Array.isArray(tracks) ? tracks : []]
        } catch {
          return [edicao.numeroEdicao, []]
        }
      }))

      setAlbum(encontrado)
      setEdicoes(edicoesApi)
      setFaixasPorEdicao(Object.fromEntries(faixasEntries))
    } catch (e) {
      setErro(e.message || 'Não foi possível carregar os dados do álbum.')
    } finally {
      setCarregando(false)
    }
  }

  useEffect(() => {
    carregarDetalhes()
    const usuario = obterUsuarioLogado()
    if (usuario?.id) {
      colecaoService.listarDoUsuario(usuario.id)
        .then((lista) => setColecoesUsuario(Array.isArray(lista) ? lista : []))
        .catch(() => setColecoesUsuario([]))
    }
    // A troca de ID deve buscar novamente os dados no backend.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  async function salvarEdicao(event) {
    event.preventDefault()
    setErro('')
    setMensagem('')
    try {
      await edicaoService.cadastrar({
        albumId: Number(id),
        numeroEdicao: Number(numeroEdicao),
        formato,
        gravadora: gravadora.trim(),
        dataLancamento: dataLancamento || null,
      })
      setMensagem('Edição cadastrada no catálogo!')
      setMostrarFormularioEdicao(false)
      setNumeroEdicao(String(Math.max(0, ...edicoes.map((e) => Number(e.numeroEdicao) || 0)) + 1))
      setFormato('Vinil')
      setGravadora('')
      setDataLancamento('')
      await carregarDetalhes()
    } catch (e) {
      setErro(e.message || 'Não foi possível cadastrar a edição.')
    }
  }

  async function salvarFaixa(event, edicao) {
    event.preventDefault()
    setErro('')
    setMensagem('')
    try {
      await faixaService.cadastrar({
        albumId: Number(id),
        numeroEdicao: Number(edicao.numeroEdicao),
        titulo: tituloFaixa.trim(),
        ordem: Number(ordemFaixa),
        duracao: converterDuracaoParaSegundos(duracao),
      })
      setMensagem('Faixa cadastrada no catálogo!')
      setTituloFaixa('')
      setDuracao('')
      setOrdemFaixa(String((faixasPorEdicao[edicao.numeroEdicao] || []).length + 2))
      const tracks = await faixaService.listarTracklist(Number(id), edicao.numeroEdicao)
      setFaixasPorEdicao((atual) => ({ ...atual, [edicao.numeroEdicao]: Array.isArray(tracks) ? tracks : [] }))
    } catch (e) {
      setErro(e.message || 'Não foi possível cadastrar a faixa.')
    }
  }

  async function adicionarAlbumNaColecao() {
    if (!colecaoSelecionada) return
    setErro('')
    setMensagem('')
    setAdicionandoColecao(true)
    try {
      await colecaoService.adicionarAlbum({
        colecaoId: Number(colecaoSelecionada),
        albumId: Number(id),
      })
      setMensagem('Álbum adicionado à sua coleção!')
      setColecaoSelecionada('')
    } catch (e) {
      setErro(e.message || 'Não foi possível adicionar o álbum à coleção.')
    } finally {
      setAdicionandoColecao(false)
    }
  }

  if (carregando) {
    return <div className="album-details-layout"><Sidebar /><main className="album-details-content"><p>Carregando álbum...</p></main></div>
  }

  if (erro && !album) {
    return <div className="album-details-layout"><Sidebar /><main className="album-details-content"><h2>Não foi possível carregar o álbum</h2><p>{erro}</p><Link to="/albuns">Voltar para álbuns</Link></main></div>
  }

  if (!album) {
    return <div className="album-details-layout"><Sidebar /><main className="album-details-content"><h2>Álbum não encontrado</h2><p>Não existe um álbum com esse identificador no catálogo.</p><Link to="/albuns">Voltar para álbuns</Link></main></div>
  }

  const artistas = Array.isArray(album.artistas) ? album.artistas : []
  const nomeArtistas = artistas.map((artista) => artista.nomeArtistico).filter(Boolean).join(', ')
  const datas = edicoes.map((edicao) => edicao.dataLancamento).filter(Boolean).sort()
  const dataMaisRecente = datas.at(-1)

  return (
    <div className="album-details-layout">
      <Sidebar />
      <main className="album-details-content">
        <Link to="/albuns" className="album-back-link"><ArrowLeft size={17} /> Voltar para álbuns</Link>

        <section className="album-profile">
          <div className="album-profile-cover">
            <span>SONORA</span>
            <div className="album-profile-vinil"><div className="album-profile-vinil-center" /></div>
          </div>
          <div className="album-profile-info">
            <span className="album-profile-label">ÁLBUM</span>
            <h1>{album.titulo}</h1>
            {artistas.length ? (
              <div className="album-artist-link">{artistas.map((artista, index) => (
                <span key={artista.id}>
                  {index > 0 ? ', ' : ''}
                  <Link to={`/artistas/${artista.id}`}>{artista.nomeArtistico}</Link>
                </span>
              ))}</div>
            ) : <p>Artista não associado a este álbum.</p>}
            <div className="album-profile-tags">
              <span>{formatarData(dataMaisRecente)}</span>
              <span>{album.genero || 'Gênero não informado'}</span>
              <span>{edicoes.length} {edicoes.length === 1 ? 'edição' : 'edições'}</span>
            </div>
          </div>
        </section>

        <section className="album-add-to-collection">
          <div className="album-add-to-collection-copy">
            <Heart size={21} />
            <div>
              <h2>Adicionar à minha coleção</h2>
              <p>Guarde este álbum em uma das suas coleções.</p>
            </div>
          </div>
          {colecoesUsuario.length ? (
            <div className="album-add-to-collection-actions">
              <select value={colecaoSelecionada} onChange={(e) => setColecaoSelecionada(e.target.value)}>
                <option value="">Escolha uma coleção</option>
                {colecoesUsuario.map((colecao) => (
                  <option key={colecao.id} value={colecao.id}>{colecao.nome} — {colecao.visibilidade}</option>
                ))}
              </select>
              <button type="button" className="album-add-button" onClick={adicionarAlbumNaColecao} disabled={!colecaoSelecionada || adicionandoColecao}>
                <Plus size={16} /> {adicionandoColecao ? 'Adicionando...' : 'Adicionar álbum'}
              </button>
            </div>
          ) : (
            <Link to="/colecao" className="album-create-collection-link">Criar minha primeira coleção</Link>
          )}
        </section>

        <section className="album-editions-section">
          <div className="album-section-heading album-heading-with-action">
            <div><span>VERSÕES DO ÁLBUM</span><h2>Edições cadastradas</h2></div>
            <button className="album-add-button" onClick={() => setMostrarFormularioEdicao((atual) => !atual)}>
              <Plus size={16} /> Adicionar edição
            </button>
          </div>

          {mostrarFormularioEdicao && (
            <form className="album-editor-form" onSubmit={salvarEdicao}>
              <h3>Nova edição</h3>
              <div className="album-editor-grid">
                <label>Número da edição *
                  <input type="number" min="1" value={numeroEdicao} onChange={(e) => setNumeroEdicao(e.target.value)} required />
                </label>
                <label>Formato *
                  <select value={formato} onChange={(e) => setFormato(e.target.value)} required>
                    <option>Vinil</option><option>CD</option><option>Fita cassete</option><option>Digital</option><option>Outro</option>
                  </select>
                </label>
                <label>Gravadora
                  <input value={gravadora} onChange={(e) => setGravadora(e.target.value)} maxLength={100} />
                </label>
                <label>Data de lançamento
                  <input type="date" value={dataLancamento} onChange={(e) => setDataLancamento(e.target.value)} />
                </label>
              </div>
              <div className="album-editor-actions">
                <button type="button" className="album-editor-cancel" onClick={() => setMostrarFormularioEdicao(false)}>Cancelar</button>
                <button type="submit" className="album-add-button">Salvar edição</button>
              </div>
            </form>
          )}

          {edicoes.length ? (
            <div className="album-editions-grid">
              {edicoes.map((edicao) => {
                const faixas = faixasPorEdicao[edicao.numeroEdicao] || []
                return (
                  <article className="album-edition-card album-edition-card-expanded" key={`${edicao.albumId}-${edicao.numeroEdicao}`}>
                    <div className="album-edition-icon">{edicao.formato === 'Vinil' || edicao.formato === 'VINIL' ? '◉' : '▣'}</div>
                    <div className="album-edition-info">
                      <h3>{edicao.formato || 'Formato não informado'} · Edição {edicao.numeroEdicao}</h3>
                      <p>{[formatarData(edicao.dataLancamento), edicao.gravadora].filter(Boolean).join(' · ')}</p>
                      <button className="album-track-toggle" onClick={() => setEdicaoAberta(edicaoAberta === edicao.numeroEdicao ? null : edicao.numeroEdicao)}>
                        <Music2 size={15} /> {faixas.length} faixas · {edicaoAberta === edicao.numeroEdicao ? 'Fechar' : 'Ver faixas'}
                      </button>
                    </div>
                    {edicaoAberta === edicao.numeroEdicao && (
                      <div className="album-edition-tracks">
                        {faixas.length ? (
                          <ol>{faixas.map((faixa, index) => (
                            <li key={faixa.id || `${faixa.ordem}-${faixa.titulo}`}>
                              <span>{faixa.ordem || index + 1}. {faixa.titulo}</span>
                              {(faixa.duracaoFormatada || faixa.duracaoSegundos || faixa.duracao) && <small>{formatarDuracao(faixa)}</small>}
                            </li>
                          ))}</ol>
                        ) : <p className="album-no-tracks">Nenhuma faixa cadastrada nesta edição.</p>}
                        <form className="album-track-form" onSubmit={(event) => salvarFaixa(event, edicao)}>
                          <h4>Adicionar faixa</h4>
                          <label>Nome da faixa *
                            <input value={tituloFaixa} onChange={(e) => setTituloFaixa(e.target.value)} maxLength={150} required />
                          </label>
                          <div className="album-track-form-row">
                            <label>Ordem *
                              <input type="number" min="1" value={ordemFaixa} onChange={(e) => setOrdemFaixa(e.target.value)} required />
                            </label>
                            <label>Duração (MM:SS ou HH:MM:SS) *
                              <input value={duracao} onChange={(e) => setDuracao(e.target.value)} placeholder="03:25 ou 00:03:25" required pattern="(\d{1,3}:\d{2}|\d{1,2}:\d{2}:\d{2})" title="Use MM:SS ou HH:MM:SS, por exemplo 03:25." />
                            </label>
                          </div>
                          <button type="submit" className="album-add-button"><Plus size={15} /> Salvar faixa</button>
                        </form>
                      </div>
                    )}
                  </article>
                )
              })}
            </div>
          ) : (
            <div className="album-tracks-empty"><h3>Este álbum ainda não possui edições cadastradas</h3><p>As edições serão exibidas aqui quando forem registradas no catálogo.</p></div>
          )}
          {erro && <p className="album-editor-error" role="alert">{erro}</p>}
          {mensagem && <p className="album-editor-success" role="status">{mensagem}</p>}
        </section>
      </main>
    </div>
  )
}

export default AlbumDetalhe
