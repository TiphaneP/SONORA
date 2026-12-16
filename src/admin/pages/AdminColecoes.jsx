import { useEffect, useState } from 'react'
import { usuarioService } from '../../services/usuarioService'
import { colecaoService } from '../../services/colecaoService'

// O administrador consulta as coleções, mas cada usuário é responsável por criar e organizar as próprias.
function AdminColecoes() {
  const [usuarios, setUsuarios] = useState([])
  const [colecoes, setColecoes] = useState([])
  const [usuarioId, setUsuarioId] = useState('')
  const [carregando, setCarregando] = useState(false)
  const [erro, setErro] = useState('')

  useEffect(() => {
    async function carregarUsuarios() {
      try {
        const dados = await usuarioService.listarTodos()
        const usuariosComuns = (Array.isArray(dados) ? dados : []).filter(
          (usuario) => String(usuario.role || '').toUpperCase() !== 'ADMIN'
        )
        setUsuarios(usuariosComuns)
      } catch (error) {
        setErro(error.message || 'Não foi possível carregar os usuários.')
      }
    }
    carregarUsuarios()
  }, [])

  async function consultarColecoes(id) {
    setUsuarioId(id)
    setColecoes([])
    setErro('')
    if (!id) return

    setCarregando(true)
    try {
      const dados = await colecaoService.listarDoUsuario(id)
      setColecoes(Array.isArray(dados) ? dados : [])
    } catch (error) {
      setErro(error.message || 'Não foi possível consultar as coleções.')
    } finally {
      setCarregando(false)
    }
  }

  return (
    <>
      <div className="admin-page-heading">
        <h1>Coleções</h1>
        <p>Consulte as coleções criadas pelos usuários da plataforma.</p>
      </div>

      <section className="admin-panel">
        <h2>Consultar coleções de um usuário</h2>
        <label className="admin-field">
          Usuário
          <select value={usuarioId} onChange={(event) => consultarColecoes(event.target.value)}>
            <option value="">Selecione um usuário</option>
            {usuarios.map((usuario) => (
              <option key={usuario.id} value={usuario.id}>
                {`${usuario.primeiroNome || ''} ${usuario.sobrenome || ''}`.trim() || usuario.user} — {usuario.email}
              </option>
            ))}
          </select>
        </label>
        <p className="admin-muted">A criação e a edição das coleções são feitas pelo próprio usuário, na área Minha Coleção.</p>
      </section>

      <section className="admin-panel">
        <h2>Coleções cadastradas</h2>
        {!usuarioId ? (
          <p className="admin-muted">Selecione um usuário para consultar suas coleções.</p>
        ) : carregando ? (
          <p className="admin-muted">Carregando coleções...</p>
        ) : colecoes.length === 0 ? (
          <p className="admin-muted">Este usuário ainda não criou coleções.</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead><tr><th>Nome</th><th>Descrição</th><th>Visibilidade</th></tr></thead>
              <tbody>
                {colecoes.map((colecao) => (
                  <tr key={colecao.id}>
                    <td>{colecao.nome}</td>
                    <td>{colecao.descricao || '—'}</td>
                    <td>{colecao.visibilidade || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {erro && <div className="admin-error" role="alert">{erro}</div>}
      </section>
    </>
  )
}

export default AdminColecoes
