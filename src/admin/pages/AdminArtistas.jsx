import { useEffect, useState } from 'react'
import { artistaService } from '../../services/artistaService'

// Permite consultar e cadastrar artistas usando os endpoints existentes.
function AdminArtistas() {
  const [artistas, setArtistas] = useState([])
  const [tipo, setTipo] = useState('SOLO')
  const [formulario, setFormulario] = useState({ nomeArtistico: '', nacionalidade: '', biografia: '', anoInicioCarreira: '', nomeCivil: '', dataNasc: '', statusAtividade: 'ATIVA' })
  const [erro, setErro] = useState('')
  const [mensagem, setMensagem] = useState('')
  const [carregando, setCarregando] = useState(true)

  async function carregarArtistas() {
    try { const dados = await artistaService.listar(); setArtistas(Array.isArray(dados) ? dados : []) }
    catch (error) { setErro(error.message) }
    finally { setCarregando(false) }
  }
  useEffect(() => { carregarArtistas() }, [])

  function atualizarCampo(event) { setFormulario({ ...formulario, [event.target.name]: event.target.value }) }

  async function cadastrarArtista(event) {
    event.preventDefault(); setErro(''); setMensagem('')
    const dadosComuns = {
      nomeArtistico: formulario.nomeArtistico,
      nacionalidade: formulario.nacionalidade,
      biografia: formulario.biografia,
      anoInicioCarreira: Number(formulario.anoInicioCarreira),
    }
    try {
      if (tipo === 'SOLO') {
        await artistaService.cadastrarSolo({ ...dadosComuns, nomeCivil: formulario.nomeCivil, dataNasc: formulario.dataNasc })
      } else {
        await artistaService.cadastrarBanda({ ...dadosComuns, statusAtividade: formulario.statusAtividade })
      }
      setMensagem('Artista cadastrado com sucesso.');
      setFormulario({ nomeArtistico: '', nacionalidade: '', biografia: '', anoInicioCarreira: '', nomeCivil: '', dataNasc: '', statusAtividade: 'ATIVA' })
      await carregarArtistas()
    } catch (error) { setErro(error.message) }
  }

  async function alterarStatus(artista) {
    const novoStatus = artista.statusAtividade === 'ATIVA' ? 'INATIVA' : 'ATIVA'
    try { await artistaService.atualizarStatusBanda(artista.id, novoStatus); setMensagem('Status atualizado.'); await carregarArtistas() }
    catch (error) { setErro(error.message) }
  }

  return (
    <>
      <div className="admin-page-heading"><h1>Artistas</h1><p>Consulte e cadastre artistas solo ou bandas no catálogo.</p></div>
      <section className="admin-panel">
        <h2>Cadastrar artista</h2>
        <form className="admin-form" onSubmit={cadastrarArtista}>
          <label className="admin-field">Tipo de artista<select value={tipo} onChange={(event) => setTipo(event.target.value)}><option value="SOLO">Artista solo</option><option value="BANDA">Banda</option></select></label>
          <label className="admin-field">
            Nome artístico
            <input
              name="nomeArtistico"
              value={formulario.nomeArtistico}
              onChange={atualizarCampo}
              maxLength={50}
              required
            />
          </label>
          <label className="admin-field">
            Nacionalidade
            <input
              name="nacionalidade"
              value={formulario.nacionalidade}
              onChange={atualizarCampo}
              maxLength={30}
              required
            />
          </label>
          <label className="admin-field">
            Ano de início da carreira
            <input
              type="text"
              name="anoInicioCarreira"
              value={formulario.anoInicioCarreira}
              onChange={(event) => {
                const valor = event.target.value.replace(/\D/g, '').slice(0, 4)
                setFormulario({ ...formulario, anoInicioCarreira: valor })
              }}
              inputMode="numeric"
              maxLength={4}
              placeholder="Ex.: 1985"
              required
            />
          </label>
          {tipo === 'SOLO' ? <>
            <label className="admin-field">
              Nome civil
              <input
                name="nomeCivil"
                value={formulario.nomeCivil}
                onChange={atualizarCampo}
                maxLength={100}
                required
              />
            </label>
            <label className="admin-field">Data de nascimento<input type="date" name="dataNasc" value={formulario.dataNasc} onChange={atualizarCampo} required /></label>
          </> : <label className="admin-field">Status de atividade<select name="statusAtividade" value={formulario.statusAtividade} onChange={atualizarCampo}><option value="ATIVA">Ativa</option><option value="INATIVA">Inativa</option></select></label>}
          <label className="admin-field" style={{ gridColumn: '1 / -1' }}>
            Biografia
            <textarea
              name="biografia"
              value={formulario.biografia}
              onChange={atualizarCampo}
              maxLength={2000}
            />
            <small>{formulario.biografia.length}/2000 caracteres</small>
          </label>
          <div className="admin-form-actions"><button className="admin-button" type="submit">Cadastrar artista</button></div>
        </form>
        {erro && <div className="admin-error">{erro}</div>}{mensagem && <div className="admin-success">{mensagem}</div>}
      </section>
      <section className="admin-panel"><h2>Artistas cadastrados</h2>
        {carregando ? <p className="admin-muted">Carregando artistas...</p> : <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Nome artístico</th><th>Tipo</th><th>Nacionalidade</th><th>Início</th><th>Status</th><th>Ação</th></tr></thead><tbody>
          {artistas.map((artista) => <tr key={artista.id}><td>{artista.nomeArtistico}</td><td>{artista.tipo}</td><td>{artista.nacionalidade}</td><td>{artista.anoInicioCarreira}</td><td>{artista.statusAtividade || '—'}</td><td>{String(artista.tipo).toUpperCase().includes('BANDA') && <button className="admin-button admin-button-secondary" onClick={() => alterarStatus(artista)}>Alterar status</button>}</td></tr>)}
        </tbody></table>{artistas.length === 0 && <div className="admin-empty">Nenhum artista encontrado.</div>}</div>}
      </section>
    </>
  )
}
export default AdminArtistas
