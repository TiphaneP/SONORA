import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Disc3,
  Users,
  Heart,
  ArrowRight,
  RefreshCw,
  AlertCircle
} from 'lucide-react'

import Sidebar from '../components/Sidebar'
import { dashboardService } from '../services/dashboardService'
import { colecaoService } from '../services/colecaoService'
import { obterUsuarioLogado } from '../services/authService'

import './Dashboard.css'

// Mostra os dados reais do catálogo retornados pela API.
function Dashboard() {
  const usuario = obterUsuarioLogado()

  const [dadosPainel, setDadosPainel] = useState(null)
  const [totalAlbunsColecao, setTotalAlbunsColecao] = useState(0)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')

  async function carregarDashboard() {
    setCarregando(true)
    setErro('')

    try {
      // Busca os indicadores gerais e os últimos álbuns cadastrados.
      const dados = await dashboardService.obterEstatisticas()
      setDadosPainel(dados)

      // A coleção é carregada separadamente para não esconder os totais gerais
      // caso exista algum problema específico na consulta das coleções.
      try {
        const colecoes = await colecaoService.listarDoUsuario(usuario.id)

        // Cada coleção informa seus álbuns por meio de um endpoint próprio.
        const albunsDasColecoes = await Promise.all(
          colecoes.map((colecao) => colecaoService.listarAlbuns(colecao.id))
        )

        // Conta álbuns sem repetir o mesmo álbum em coleções diferentes.
        const idsDosAlbuns = new Set(
          albunsDasColecoes.flatMap((lista) =>
            lista.map((item) => item.albumId)
          ).filter(Boolean)
        )

        setTotalAlbunsColecao(idsDosAlbuns.size)
      } catch (erroColecao) {
        console.error('Não foi possível carregar a coleção do usuário:', erroColecao)
      }
    } catch (error) {
      setErro(error.message || 'Não foi possível carregar os dados do SONORA.')
    } finally {
      setCarregando(false)
    }
  }

  useEffect(() => {
    carregarDashboard()
  }, [])

  const ultimosAlbuns = dadosPainel?.ultimosAlbunsCadastrados || []
  const nomeUsuario = usuario?.primeiroNome || 'bem-vindo'
  const quantidadeAlbuns = dadosPainel?.totalAlbuns ?? 0
  const quantidadeArtistas = dadosPainel?.totalArtistas ?? 0

  return (
    <div className="dashboard-container">
      <Sidebar />

      <main className="dashboard-content">
        <header className="dashboard-header">
          <div className="dashboard-welcome">
            <span className="dashboard-eyebrow">SEU ESPAÇO MUSICAL</span>
            <h1>Olá, {nomeUsuario}!</h1>
            <p>Acompanhe as novidades e descubra histórias através da música.</p>
          </div>

          <div className="dashboard-profile">
            <Link
              to="/perfil"
              className="dashboard-profile-button"
              aria-label="Acessar meu perfil"
              title="Meu perfil"
            >
              <span className="dashboard-profile-initial">
                {nomeUsuario.charAt(0).toUpperCase()}
              </span>
            </Link>
          </div>
        </header>

        {erro && (
          <div className="dashboard-api-error" role="alert">
            <AlertCircle size={18} />
            <span>{erro}</span>
            <button type="button" onClick={carregarDashboard}>
              <RefreshCw size={15} /> Tentar novamente
            </button>
          </div>
        )}

        <section className="dashboard-statistics" aria-label="Estatísticas do catálogo">
          <article className="dashboard-stat-card">
            <div className="dashboard-stat-icon"><Disc3 size={23} /></div>
            <div>
              <strong>{carregando ? '—' : quantidadeAlbuns}</strong>
              <span>Álbuns no catálogo</span>
            </div>
          </article>

          <article className="dashboard-stat-card">
            <div className="dashboard-stat-icon"><Users size={23} /></div>
            <div>
              <strong>{carregando ? '—' : quantidadeArtistas}</strong>
              <span>Artistas cadastrados</span>
            </div>
          </article>

          <article className="dashboard-stat-card">
            <div className="dashboard-stat-icon"><Heart size={23} /></div>
            <div>
              <strong>{carregando ? '—' : totalAlbunsColecao}</strong>
              <span>Álbuns na sua coleção</span>
            </div>
          </article>
        </section>

        <section className="dashboard-recent">
          <div className="dashboard-section-heading">
            <div>
              <span>NOVIDADES DO CATÁLOGO</span>
              <h2>Últimos álbuns cadastrados</h2>
            </div>
            <Link to="/albuns" className="dashboard-see-all">
              Ver catálogo <ArrowRight size={16} />
            </Link>
          </div>

          {carregando ? (
            <p className="dashboard-feedback">Carregando álbuns do catálogo...</p>
          ) : ultimosAlbuns.length === 0 ? (
            <div className="dashboard-empty">
              <Disc3 size={30} />
              <p>Ainda não há álbuns cadastrados no catálogo.</p>
            </div>
          ) : (
            <div className="dashboard-album-grid">
              {ultimosAlbuns.slice(0, 4).map((album, indice) => {
                const nomesArtistas = (album.artistas || [])
                  .map((artista) => artista.nomeArtistico || artista.nome)
                  .filter(Boolean)
                  .join(', ')

                return (
                  <Link
                    to={`/albuns/${album.id}`}
                    className="dashboard-album-card"
                    key={album.id}
                  >
                    <div className={`dashboard-album-cover ${['capa-terracota', 'capa-azul', 'capa-preta', 'capa-marrom'][indice % 4]}`}>
                      <span>SONORA</span>
                      <div className="dashboard-album-vinil"><div /></div>
                    </div>

                    <div className="dashboard-album-info">
                      <span>{String(album.genero || 'SEM GÊNERO').replaceAll('_', ' ')}</span>
                      <h3>{album.titulo}</h3>
                      <p>{nomesArtistas || 'Artista não informado'}</p>
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
        </section>

        <section className="dashboard-collection">
          <div className="dashboard-collection-icon"><Heart size={25} /></div>
          <div className="dashboard-collection-info">
            <span>SUA BIBLIOTECA PESSOAL</span>
            <h2>Minha coleção</h2>
            <p>
              {carregando
                ? 'Consultando suas coleções...'
                : totalAlbunsColecao === 0
                  ? 'Sua coleção está esperando por novos discos.'
                  : `Você possui ${totalAlbunsColecao} ${totalAlbunsColecao === 1 ? 'álbum' : 'álbuns'} na sua coleção.`}
            </p>
          </div>
          <Link to="/colecao" className="dashboard-collection-link">
            Ver coleção <ArrowRight size={16} />
          </Link>
        </section>

        <p className="dashboard-footer">SONORA · CATÁLOGO MUSICAL</p>
      </main>
    </div>
  )
}

export default Dashboard
