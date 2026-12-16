import { useEffect, useMemo, useState } from 'react'
import { Users, Mic2, Disc3, Library, Layers3, Music2, TrendingUp, RefreshCw } from 'lucide-react'
import { dashboardService } from '../../services/dashboardService'
import { Link } from 'react-router-dom'

function AdminDashboard() {
  const [estatisticas, setEstatisticas] = useState(null)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')

  async function carregarEstatisticas() {
    setCarregando(true)
    setErro('')
    try {
      const dados = await dashboardService.obterEstatisticas()
      setEstatisticas(dados)
    } catch (error) {
      setErro(error.message || 'Não foi possível carregar os indicadores.')
    } finally {
      setCarregando(false)
    }
  }

  useEffect(() => { carregarEstatisticas() }, [])

  const indicadores = [
    { titulo: 'Usuários cadastrados', campo: 'totalUsuarios', Icone: Users, cor: 'violet', destino: '/admin/usuarios' },
    { titulo: 'Artistas', campo: 'totalArtistas', Icone: Mic2, cor: 'blue', destino: '/admin/artistas' },
    { titulo: 'Álbuns', campo: 'totalAlbuns', Icone: Disc3, cor: 'orange', destino: '/admin/catalogo' },
    { titulo: 'Edições', campo: 'totalEdicoes', Icone: Layers3, cor: 'teal', destino: '/admin/catalogo' },
    { titulo: 'Coleções públicas', campo: 'totalColecoesPublicas', Icone: Library, cor: 'pink', destino: '/admin/colecoes' },
  ]

  const generos = useMemo(() => Object.entries(estatisticas?.albunsPorGenero || {})
    .sort((a, b) => b[1] - a[1]), [estatisticas])
  const maiorQuantidade = Math.max(1, ...generos.map(([, quantidade]) => Number(quantidade) || 0))
  const totalAlbunsPorGenero = generos.reduce((total, [, quantidade]) => total + Number(quantidade || 0), 0)

  return (
    <>
      <div className="admin-page-heading admin-dashboard-heading">
        <div><span className="admin-eyebrow">SONORA • CENTRAL DE CONTROLE</span><h1>Visão geral</h1><p>Acompanhe a saúde e a atividade do catálogo musical.</p></div>
        <button className="admin-refresh-button" onClick={carregarEstatisticas} disabled={carregando}><RefreshCw size={15} className={carregando ? 'admin-spin' : ''}/> Atualizar dados</button>
      </div>
      {erro && <div className="admin-error">{erro}</div>}
      {carregando && !estatisticas ? <p className="admin-muted">Carregando informações do servidor...</p> : (
        <>
          <div className="admin-stats">
            {indicadores.map(({ titulo, campo, Icone, cor, destino }) => (
              <Link className="admin-stat-link" to={destino} key={campo} aria-label={`Abrir ${titulo}`}>
                <article className={`admin-stat admin-stat-${cor}`}>
                  <div className="admin-stat-icon"><Icone size={19}/></div>
                  <span>{titulo}</span>
                  <strong>{estatisticas?.[campo] ?? 0}</strong>
                  <small>Ver detalhes <span aria-hidden="true">↗</span></small>
                </article>
              </Link>
            ))}
          </div>
          <div className="admin-dashboard-grid">
            <section className="admin-panel admin-chart-panel">
              <div className="admin-section-heading"><div><span className="admin-section-kicker">DISTRIBUIÇÃO</span><h2>Álbuns por gênero</h2></div><span className="admin-chart-total"><Disc3 size={16}/>{totalAlbunsPorGenero} álbuns</span></div>
              {generos.length ? <div className="admin-bars">{generos.map(([genero, quantidade], index) => (
                <div className="admin-bar-row" key={genero}>
                  <div className="admin-bar-label"><span>{genero}</span><strong>{quantidade}</strong></div>
                  <div className="admin-bar-track"><span className={`admin-bar-fill admin-bar-color-${index % 5}`} style={{ width: `${Math.max(5, (Number(quantidade) / maiorQuantidade) * 100)}%` }}/></div>
                </div>
              ))}</div> : <p className="admin-muted">Ainda não há dados de gênero disponíveis.</p>}
              <p className="admin-chart-note">Distribuição calculada a partir dos álbuns cadastrados no banco de dados.</p>
            </section>
            <section className="admin-panel admin-summary-panel">
              <div className="admin-section-heading"><div><span className="admin-section-kicker">RESUMO</span><h2>Catálogo SONORA</h2></div><div className="admin-summary-icon"><TrendingUp size={19}/></div></div>
              <div className="admin-summary-list">
                <div><span><Users size={16}/> Comunidade</span><strong>{estatisticas?.totalUsuarios ?? 0} usuários</strong></div>
                <div><span><Mic2 size={16}/> Artistas registrados</span><strong>{estatisticas?.totalArtistas ?? 0}</strong></div>
                <div><span><Music2 size={16}/> Obras musicais</span><strong>{estatisticas?.totalAlbuns ?? 0}</strong></div>
                <div><span><Layers3 size={16}/> Edições catalogadas</span><strong>{estatisticas?.totalEdicoes ?? 0}</strong></div>
              </div>
              <p className="admin-chart-note">Indicadores fornecidos pelo endpoint <strong>GET /api/dashboard</strong>.</p>
            </section>
          </div>
        </>
      )}
    </>
  )
}
export default AdminDashboard
