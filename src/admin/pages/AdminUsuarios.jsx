import { useEffect, useState } from 'react'
import { usuarioService } from '../../services/usuarioService'

// Esta página consulta os usuários; não oferece edição ou exclusão porque a API não possui essas operações.
function AdminUsuarios() {
  const [usuarios, setUsuarios] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')

  useEffect(() => {
    async function carregarUsuarios() {
      try {
        const dados = await usuarioService.listarTodos()
        setUsuarios(Array.isArray(dados) ? dados : [])
      } catch (error) {
        setErro(error.message)
      } finally {
        setCarregando(false)
      }
    }
    carregarUsuarios()
  }, [])

  return (
    <>
      <div className="admin-page-heading"><h1>Usuários</h1><p>Consulte os usuários cadastrados na plataforma.</p></div>
      <section className="admin-panel">
        <h2>Usuários cadastrados</h2>
        <p className="admin-muted">A listagem utiliza <strong>GET /api/usuarios</strong>. Nesta versão, o painel permite consulta, sem editar, suspender ou excluir contas.</p>
        {erro && <div className="admin-error">{erro}</div>}
        {carregando ? <p className="admin-muted">Carregando usuários...</p> : (
          <div className="admin-table-wrap"><table className="admin-table">
            <thead><tr><th>Nome</th><th>Usuário</th><th>E-mail</th><th>Localidade</th><th>Perfil</th></tr></thead>
            <tbody>{usuarios.map((usuario) => (
              <tr key={usuario.id}><td>{usuario.primeiroNome} {usuario.sobrenome}</td><td>{usuario.user || '—'}</td><td>{usuario.email}</td><td>{[usuario.cidade, usuario.estado, usuario.pais].filter(Boolean).join(', ') || '—'}</td><td>{usuario.role || 'USUARIO'}</td></tr>
            ))}</tbody>
          </table>{usuarios.length === 0 && <div className="admin-empty">Nenhum usuário encontrado.</div>}</div>
        )}
      </section>
    </>
  )
}
export default AdminUsuarios
