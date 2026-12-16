import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart, Disc3, Search, Trash2, Plus } from 'lucide-react'
import Sidebar from '../components/Sidebar'
import { colecaoService } from '../services/colecaoService'
import { albumService } from '../services/albumService'
import { obterUsuarioLogado } from '../services/authService'
import './Colecao.css'

function Colecao() {
  const usuario = obterUsuarioLogado()
  const [colecoes, setColecoes] = useState([])
  const [colecaoId, setColecaoId] = useState('')
  const [itens, setItens] = useState([])
  const [albuns, setAlbuns] = useState([])
  const [busca, setBusca] = useState('')
  const [novoNome, setNovoNome] = useState('Minha coleção')
  const [visibilidade, setVisibilidade] = useState('PRIVADA')
  const [editando, setEditando] = useState(false)
  const [nomeEdicao, setNomeEdicao] = useState('')
  const [descricaoEdicao, setDescricaoEdicao] = useState('')
  const [visibilidadeEdicao, setVisibilidadeEdicao] = useState('PRIVADA')
  const [albumId, setAlbumId] = useState('')
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [mensagem, setMensagem] = useState('')

  async function carregarColecoes(idPreferido) {
    const [lista, catalogo] = await Promise.all([
      colecaoService.listarDoUsuario(usuario.id), albumService.listar()
    ])
    setColecoes(Array.isArray(lista) ? lista : [])
    setAlbuns(Array.isArray(catalogo) ? catalogo : [])
    const proximoId = String(idPreferido || colecaoId || lista?.[0]?.id || '')
    setColecaoId(proximoId)
    if (proximoId) setItens(await colecaoService.listarAlbuns(proximoId))
    else setItens([])
  }

  useEffect(() => {
    let ativo = true
    ;(async () => {
      if (!usuario?.id) { setErro('Faça login novamente para acessar suas coleções.'); setCarregando(false); return }
      try {
        const [lista, catalogo] = await Promise.all([colecaoService.listarDoUsuario(usuario.id), albumService.listar()])
        if (!ativo) return
        setColecoes(Array.isArray(lista) ? lista : [])
        setAlbuns(Array.isArray(catalogo) ? catalogo : [])
        const primeira = lista?.[0]
        if (primeira) { setColecaoId(String(primeira.id)); setItens(await colecaoService.listarAlbuns(primeira.id)) }
      } catch (e) { if (ativo) setErro(e.message || 'Não foi possível carregar sua coleção.') }
      finally { if (ativo) setCarregando(false) }
    })()
    return () => { ativo = false }
  }, [usuario?.id])

  async function selecionarColecao(id) {
    setColecaoId(id); setErro(''); setMensagem('')
    try { setItens(id ? await colecaoService.listarAlbuns(id) : []) }
    catch (e) { setErro(e.message) }
  }

  async function criarColecao(event) {
    event.preventDefault(); setErro(''); setMensagem('')
    try {
      const criada = await colecaoService.criar({ nome: novoNome.trim(), descricao: '', visibilidade, usuarioId: usuario.id })
      setMensagem('Coleção criada no banco de dados.')
      setNovoNome('')
      await carregarColecoes(criada.id)
    } catch (e) { setErro(e.message || 'Não foi possível criar a coleção.') }
  }

  function iniciarEdicaoColecao() {
    const atual = colecoes.find((item) => String(item.id) === String(colecaoId))
    if (!atual) return
    setNomeEdicao(atual.nome || '')
    setDescricaoEdicao(atual.descricao || '')
    setVisibilidadeEdicao(atual.visibilidade || 'PRIVADA')
    setEditando(true)
    setErro(''); setMensagem('')
  }

  async function salvarEdicaoColecao(event) {
    event.preventDefault(); setErro(''); setMensagem('')
    try {
      await colecaoService.atualizar(colecaoId, { nome: nomeEdicao.trim(), descricao: descricaoEdicao.trim(), visibilidade: visibilidadeEdicao, usuarioId: usuario.id })
      setMensagem('Coleção atualizada com sucesso.')
      setEditando(false)
      await carregarColecoes(colecaoId)
    } catch (e) { setErro(e.message || 'Não foi possível atualizar a coleção.') }
  }

  async function adicionarAlbum(event) {
    event.preventDefault(); setErro(''); setMensagem('')
    try {
      await colecaoService.adicionarAlbum({ colecaoId: Number(colecaoId), albumId: Number(albumId) })
      setMensagem('Álbum adicionado à coleção.')
      setAlbumId('')
      setItens(await colecaoService.listarAlbuns(colecaoId))
    } catch (e) { setErro(e.message || 'Não foi possível adicionar o álbum.') }
  }

  async function removerAlbum(id) {
    if (!window.confirm('Remover este álbum da coleção?')) return
    setErro(''); setMensagem('')
    try {
      await colecaoService.removerAlbum(colecaoId, id)
      setItens(await colecaoService.listarAlbuns(colecaoId))
      setMensagem('Álbum removido da coleção.')
    } catch (e) { setErro(e.message || 'Não foi possível remover o álbum.') }
  }

  const filtrados = useMemo(() => itens.filter(item => `${item.tituloAlbum || ''} ${item.generoAlbum || ''}`.toLowerCase().includes(busca.toLowerCase())), [itens, busca])
  const totalAlbuns = new Set(itens.map(item => item.albumId)).size

  return (
    <div className="colecao-layout">
      <Sidebar />
      <main className="colecao-content">
        <header className="colecao-header">
          <div>
            <span className="colecao-subtitle">SEU ACERVO MUSICAL</span>
            <h1>Minha coleção</h1>
            <p>Organize seus álbuns e monte seu próprio catálogo.</p>
          </div>
          <div className="colecao-header-icon"><Heart size={26} /></div>
        </header>

        {erro && <p className="colecao-alerta colecao-alerta-erro" role="alert">{erro}</p>}
        {mensagem && <p className="colecao-alerta colecao-alerta-sucesso" role="status">{mensagem}</p>}

        <section className="colecao-estatisticas">
          <article className="colecao-stat-card">
            <Disc3 size={23} />
            <div><strong>{totalAlbuns}</strong><span>Álbuns na coleção selecionada</span></div>
          </article>
          <article className="colecao-stat-card">
            <Heart size={23} />
            <div><strong>{colecoes.length}</strong><span>Coleções criadas</span></div>
          </article>
        </section>

        <section className="colecao-painel">
          <div className="colecao-painel-topo">
            <div>
              <span className="colecao-secao-label">GERENCIAMENTO</span>
              <h2>Suas coleções</h2>
            </div>
            <label className="colecao-seletor">
              <span>Coleção selecionada</span>
              <select value={colecaoId} onChange={e => { selecionarColecao(e.target.value); setEditando(false) }}>
                <option value="">Selecione uma coleção</option>
                {colecoes.map(c => <option key={c.id} value={c.id}>{c.nome} — {c.visibilidade}</option>)}
              </select>
            </label>
          </div>

          <form onSubmit={criarColecao} className="colecao-criar-form">
            <label>
              <span>Nome da nova coleção</span>
              <input value={novoNome} onChange={e => setNovoNome(e.target.value)} placeholder="Ex.: Meus discos favoritos" required maxLength={40} />
            </label>
            <label>
              <span>Visibilidade</span>
              <select value={visibilidade} onChange={e => setVisibilidade(e.target.value)}>
                <option value="PRIVADA">Privada</option><option value="PUBLICA">Pública</option>
              </select>
            </label>
            <button type="submit"><Plus size={16} /> Criar coleção</button>
          </form>

          {colecaoId && (
            <div className="colecao-acoes">
              <span>Gerencie os detalhes e os álbuns desta coleção.</span>
              <button type="button" className="colecao-editar-btn" onClick={iniciarEdicaoColecao}>Editar coleção</button>
            </div>
          )}

          {editando && (
            <form className="colecao-editar-form" onSubmit={salvarEdicaoColecao}>
              <h3>Editar coleção</h3>
              <label>Nome<input value={nomeEdicao} onChange={e => setNomeEdicao(e.target.value)} maxLength={40} required /></label>
              <label>Descrição<textarea value={descricaoEdicao} onChange={e => setDescricaoEdicao(e.target.value)} rows={3} /></label>
              <label>Visibilidade<select value={visibilidadeEdicao} onChange={e => setVisibilidadeEdicao(e.target.value)}><option value="PRIVADA">Privada</option><option value="PUBLICA">Pública</option></select></label>
              <div className="colecao-editar-acoes"><button type="button" className="colecao-cancelar" onClick={() => setEditando(false)}>Cancelar</button><button type="submit">Salvar alterações</button></div>
            </form>
          )}
        </section>

        {colecaoId && (
          <form className="colecao-adicionar-form" onSubmit={adicionarAlbum}>
            <div>
              <span className="colecao-secao-label">AMPLIE SEU ACERVO</span>
              <h2>Adicionar álbum</h2>
              <p>Escolha um álbum do catálogo para incluir nesta coleção.</p>
            </div>
            <label>
              <span>Álbum</span>
              <select value={albumId} onChange={e => setAlbumId(e.target.value)} required>
                <option value="">Selecione um álbum</option>
                {albuns.filter(a => !itens.some(i => Number(i.albumId) === Number(a.id))).map(a => <option key={a.id} value={a.id}>{a.titulo}</option>)}
              </select>
            </label>
            <button type="submit" disabled={!albumId}><Plus size={16} /> Adicionar à coleção</button>
          </form>
        )}

        <section className="colecao-lista">
          <div className="colecao-lista-heading">
            <div><span className="colecao-secao-label">SEU ACERVO</span><h2>Álbuns adicionados</h2></div>
            <span className="colecao-contagem">{filtrados.length} {filtrados.length === 1 ? 'álbum' : 'álbuns'}</span>
          </div>
          {colecaoId && (
            <div className="colecao-busca"><Search size={18} /><input placeholder="Buscar álbum ou gênero..." value={busca} onChange={e => setBusca(e.target.value)} /></div>
          )}
          {carregando ? <div className="colecao-vazia">Carregando suas coleções...</div>
            : !colecaoId ? <div className="colecao-vazia"><Heart size={36} /><h3>Comece seu acervo musical</h3><p>Crie uma coleção para guardar os álbuns que fazem parte da sua história musical.</p></div>
            : filtrados.length ? (
              <div className="colecao-grid">
                {filtrados.map(item => (
                  <article className="colecao-card" key={`${item.colecaoId}-${item.albumId}`}>
                    <Link className="colecao-card-capa-link" to={`/albuns/${item.albumId}`} aria-label={`Abrir álbum ${item.tituloAlbum}`}>
                      <div className="colecao-capa"><span>SONORA</span><div className="colecao-vinil"><div /></div></div>
                    </Link>
                    <div className="colecao-card-info">
                      <span className="colecao-genero">{item.generoAlbum || 'Gênero não informado'}</span>
                      <Link className="colecao-album-link" to={`/albuns/${item.albumId}`}><h3>{item.tituloAlbum}</h3></Link>
                      <div className="colecao-card-meta"><span>Adicionado em {item.dataInclusao || '—'}</span></div>
                      <button className="colecao-remover" type="button" onClick={() => removerAlbum(item.albumId)}><Trash2 size={15} /> Remover da coleção</button>
                    </div>
                  </article>
                ))}
              </div>
            ) : <div className="colecao-vazia"><Heart size={36} /><h3>Nenhum álbum encontrado</h3><p>Adicione álbuns do catálogo ou tente outra busca.</p><Link to="/albuns">Explorar álbuns</Link></div>
          }
        </section>
      </main>
    </div>
  )
}
export default Colecao
