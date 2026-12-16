import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Users, Search, Disc3 } from 'lucide-react'
import Sidebar from '../components/Sidebar'
import { usuarioService } from '../services/usuarioService'
import { colecaoService } from '../services/colecaoService'
import { obterUsuarioLogado } from '../services/authService'
import './Comunidade.css'

function Comunidade() {
  const [usuarios, setUsuarios] = useState([])
  const [contagens, setContagens] = useState({})
  const [busca, setBusca] = useState('')
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const atual = obterUsuarioLogado()

  useEffect(() => {
    let ativo = true

    ;(async () => {
      try {
        const lista = await usuarioService.listarTodos()
        // A comunidade exibe somente contas comuns, nunca contas administrativas.
        const outros = (Array.isArray(lista) ? lista : []).filter((usuario) =>
          String(usuario.role || '').toUpperCase() !== 'ADMIN' &&
          String(usuario.id) !== String(atual?.id)
        )

        const resultados = await Promise.all(outros.map(async (usuario) => {
          try {
            const colecoes = await colecaoService.listarPublicasDoUsuario(usuario.id)
            const itens = await Promise.all((colecoes || []).map((colecao) =>
              colecaoService.listarAlbuns(colecao.id)
            ))
            return [usuario.id, itens.reduce((total, albuns) =>
              total + (Array.isArray(albuns) ? albuns.length : 0), 0
            )]
          } catch {
            return [usuario.id, 0]
          }
        }))

        if (ativo) {
          setUsuarios(outros)
          setContagens(Object.fromEntries(resultados))
        }
      } catch (error) {
        if (ativo) setErro(error.message || 'Não foi possível carregar a comunidade.')
      } finally {
        if (ativo) setCarregando(false)
      }
    })()

    return () => { ativo = false }
  }, [atual?.id])

  const filtrados = useMemo(() => usuarios.filter((usuario) =>
    `${usuario.primeiroNome || ''} ${usuario.sobrenome || ''} ${usuario.user || ''}`
      .toLowerCase().includes(busca.toLowerCase())
  ), [usuarios, busca])

  return (
    <div className="comunidade-layout">
      <Sidebar />
      <main className="comunidade-content">
        <header className="comunidade-heading">
          <div><span>SONORA SOCIAL</span><h1>Comunidade</h1><p>Encontre pessoas que compartilham seu amor pela música.</p></div>
          <div className="comunidade-heading-icon"><Users size={27} /></div>
        </header>

      

        <div className="comunidade-search">
          <Search size={18} />
          <input placeholder="Buscar pessoas pelo nome ou usuário..." value={busca} onChange={(event) => setBusca(event.target.value)} />
        </div>

        <section className="comunidade-list-heading">
          <div><span>USUÁRIOS CADASTRADOS</span><h2>Pessoas da comunidade</h2></div>
          <small>{filtrados.length} perfis</small>
        </section>

        {carregando ? <div className="comunidade-empty">Carregando usuários reais...</div>
          : erro ? <div className="comunidade-empty">Não foi possível carregar a comunidade: {erro}</div>
          : filtrados.length ? (
            <div className="comunidade-grid">
              {filtrados.map((usuario) => {
                const nome = `${usuario.primeiroNome || ''} ${usuario.sobrenome || ''}`.trim() || usuario.user
                return (
                  <article className="comunidade-card" key={usuario.id}>
                    <div className="comunidade-user-top">
                      <div className="comunidade-avatar">{(usuario.primeiroNome || usuario.user || '?').charAt(0).toUpperCase()}</div>
                      <div><h3>{nome}</h3><span>@{usuario.user}</span></div>
                    </div>
                    <p>{usuario.cidade && usuario.estado ? `${usuario.cidade}, ${usuario.estado}` : 'Membro do SONORA'}</p>
                    <div className="comunidade-user-meta"><Disc3 size={16} />{contagens[usuario.id] ?? 0} álbuns em coleções públicas</div>
                    <div className="comunidade-card-actions"><Link to={`/colecao-publica/${usuario.id}`}>Ver coleções públicas</Link><span /></div>
                  </article>
                )
              })}
            </div>
          ) : <div className="comunidade-empty">{busca ? 'Nenhum perfil encontrado.' : 'Ainda não há outros usuários cadastrados na comunidade.'}</div>}

        <p className="comunidade-note">A comunidade apresenta os perfis dos usuários. Contas administrativas não aparecem nesta área.</p>
      </main>
    </div>
  )
}

export default Comunidade
