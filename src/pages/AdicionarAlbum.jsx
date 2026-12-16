import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Disc3, Info } from 'lucide-react'
import Sidebar from '../components/Sidebar'
import { albumService } from '../services/albumService'
import { artistaService } from '../services/artistaService'
import { edicaoService } from '../services/edicaoService'
import './AdicionarAlbum.css'

const FORMATOS = ['VINIL', 'CD', 'DIGITAL', 'CASSETE', 'OUTRO']

function AdicionarAlbum() {
  const navigate = useNavigate()

  const [titulo, setTitulo] = useState('')
  const [artistaId, setArtistaId] = useState('')
  const [genero, setGenero] = useState('')
  const [dataLancamento, setDataLancamento] = useState('')
  const [formato, setFormato] = useState('VINIL')
  const [gravadora, setGravadora] = useState('')
  const [artistas, setArtistas] = useState([])
  const [generos, setGeneros] = useState([])
  const [carregandoDados, setCarregandoDados] = useState(true)
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState('')
  const [aviso, setAviso] = useState('')

  useEffect(() => {
    let ativo = true

    async function carregarOpcoes() {
      try {
        const [listaArtistas, listaGeneros] = await Promise.all([
          artistaService.listar(),
          albumService.listarGeneros(),
        ])
        if (ativo) {
          setArtistas(Array.isArray(listaArtistas) ? listaArtistas : [])
          setGeneros(Array.isArray(listaGeneros) ? listaGeneros : [])
        }
      } catch (e) {
        if (ativo) setErro(e.message || 'Não foi possível carregar artistas e gêneros do servidor.')
      } finally {
        if (ativo) setCarregandoDados(false)
      }
    }

    carregarOpcoes()
    return () => { ativo = false }
  }, [])

  async function salvarAlbum(event) {
    event.preventDefault()
    setErro('')
    setAviso('')

    if (!artistaId || !genero) {
      setErro('Selecione um artista e um gênero musical.')
      return
    }

    setSalvando(true)
    let albumCriado = null

    try {
      // Primeiro cria o álbum no banco por meio da API.
      albumCriado = await albumService.cadastrar({
        titulo: titulo.trim(),
        genero,
        artistasIds: [Number(artistaId)],
      })

      // Depois cria a primeira edição vinculada ao ID devolvido pela API.
      try {
        await edicaoService.cadastrar({
          albumId: albumCriado.id,
          numeroEdicao: 1,
          formato,
          gravadora: gravadora.trim(),
          dataLancamento,
        })
      } catch (e) {
        setAviso(`O álbum foi cadastrado (ID ${albumCriado.id}), mas a edição não foi salva: ${e.message}. Você pode cadastrar a edição depois.`)
        return
      }

      navigate('/albuns', {
        replace: true,
        state: { mensagem: 'Álbum e primeira edição cadastrados no banco de dados!' },
      })
    } catch (e) {
      setErro(e.message || 'Não foi possível cadastrar o álbum.')
    } finally {
      setSalvando(false)
    }
  }

  return (
    <div className="adicionar-album-layout">
      <Sidebar />
      <main className="adicionar-album-content">
        <Link to="/albuns" className="adicionar-voltar">
          <ArrowLeft size={17} /> Voltar para álbuns
        </Link>

        <header className="adicionar-album-header">
          <span>CONTRIBUA COM O CATÁLOGO</span>
          <h1>Adicionar álbum</h1>
          <p>Cadastre uma obra musical diretamente no catálogo do SONORA.</p>
        </header>

        <form className="adicionar-album-form" onSubmit={salvarAlbum}>
          <div className="adicionar-form-heading">
            <Disc3 size={22} />
            <div>
              <h2>Informações do álbum</h2>
              <p>Os dados serão enviados para a API e armazenados no PostgreSQL.</p>
            </div>
          </div>

          {carregandoDados ? (
            <p>Carregando artistas e gêneros cadastrados...</p>
          ) : (
            <div className="adicionar-campos">
              <label className="campo-largo">
                Título do álbum *
                <input
                  type="text"
                  value={titulo}
                  onChange={(e) => setTitulo(e.target.value)}
                  placeholder="Ex.: Clube da Esquina"
                  maxLength={120}
                  required
                />
              </label>

              <label>
                Artista cadastrado *
                <select value={artistaId} onChange={(e) => setArtistaId(e.target.value)} required>
                  <option value="">Selecione um artista</option>
                  {artistas.map((artista) => (
                    <option key={artista.id} value={artista.id}>
                      {artista.nomeArtistico}
                    </option>
                  ))}
                </select>
                <small className="adicionar-ajuda">
                  A lista é carregada diretamente de /api/artistas. O artista precisa existir no catálogo.
                </small>
              </label>

              <label>
                Gênero musical *
                <select value={genero} onChange={(e) => setGenero(e.target.value)} required>
                  <option value="">Selecione um gênero</option>
                  {generos.map((item) => (
                    <option key={item.codigo} value={item.codigo}>{item.descricao}</option>
                  ))}
                </select>
              </label>

              <div className="campo-largo adicionar-form-heading" style={{ margin: '8px 0 0', paddingBottom: 12 }}>
                <Disc3 size={20} />
                <div>
                  <h2>Primeira edição</h2>
                  <p>O backend exige uma edição com formato, gravadora e data de lançamento.</p>
                </div>
              </div>

              <label>
                Formato *
                <select value={formato} onChange={(e) => setFormato(e.target.value)} required>
                  {FORMATOS.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              </label>

              <label>
                Gravadora *
                <input
                  type="text"
                  value={gravadora}
                  onChange={(e) => setGravadora(e.target.value)}
                  placeholder="Ex.: EMI, Universal..."
                  maxLength={60}
                  required
                />
              </label>

              <label className="campo-largo">
                Data de lançamento *
                <input
                  type="date"
                  value={dataLancamento}
                  onChange={(e) => setDataLancamento(e.target.value)}
                  max={new Date().toISOString().slice(0, 10)}
                  required
                />
              </label>
            </div>
          )}

          {erro && <p className="adicionar-mensagem-erro" role="alert">{erro}</p>}
          {aviso && <p className="adicionar-mensagem-erro" role="alert">{aviso}</p>}

          <div className="adicionar-nota">
            <Info size={18} />
            <p>
              Este formulário envia os dados reais para o backend. Nesta versão da API, capa e descrição
              ainda não são campos aceitos pelo cadastro de álbum; por isso, não mostramos opções que
              aparentariam salvar informações que o servidor não armazena.
            </p>
          </div>

          <div className="adicionar-acoes">
            <Link to="/albuns" className="adicionar-cancelar">Cancelar</Link>
            <button type="submit" className="adicionar-salvar" disabled={carregandoDados || salvando || artistas.length === 0 || generos.length === 0}>
              {salvando ? 'Salvando no catálogo...' : 'Cadastrar álbum'}
            </button>
          </div>
        </form>
      </main>
    </div>
  )
}

export default AdicionarAlbum
