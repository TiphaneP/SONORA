
import { useEffect, useState } from 'react'
import { artistaService } from '../../services/artistaService'
import { albumService } from '../../services/albumService'
import { edicaoService } from '../../services/edicaoService'
import { faixaService } from '../../services/faixaService'
import { obterUsuarioLogado } from '../../services/authService'

function AdminCatalogo() {
  // ESTADOS DO CATÁLOGO
  const [artistas, setArtistas] = useState([])
  const [albuns, setAlbuns] = useState([])
  const [edicoes, setEdicoes] = useState([])

  // ESTADOS DOS FORMULÁRIOS
  const [album, setAlbum] = useState({
    titulo: '',
    genero: '',
    artistasIds: []
  })

  const [edicao, setEdicao] = useState({
    albumId: '',
    numeroEdicao: '',
    formato: '',
    gravadora: '',
    dataLancamento: ''
  })

  const [faixa, setFaixa] = useState({
    albumId: '',
    numeroEdicao: '',
    titulo: '',
    ordem: '',
    duracao: ''
  })

  // ESTADOS DE CONTROLE
  const [generos, setGeneros] = useState([])
  const [mensagem, setMensagem] = useState('')
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(true)

  const admin = obterUsuarioLogado()

  // CARREGAMENTO DOS DADOS DO CATÁLOGO
  async function carregarCatalogo() {
    setCarregando(true)

    try {
      const [listaArtistas, listaGeneros, listaAlbuns] = await Promise.all([
        artistaService.listar(),
        albumService.listarGeneros(),
        albumService.listar()
      ])

      setArtistas(Array.isArray(listaArtistas) ? listaArtistas : [])
      setGeneros(Array.isArray(listaGeneros) ? listaGeneros : [])

      const albunsComEdicoes = await Promise.all(
        (Array.isArray(listaAlbuns) ? listaAlbuns : []).map(async (item) => {
          try {
            return {
              ...item,
              edicoes: await edicaoService.listarPorAlbum(item.id)
            }
          } catch {
            return {
              ...item,
              edicoes: []
            }
          }
        })
      )

      setAlbuns(albunsComEdicoes)
      setEdicoes(albunsComEdicoes.flatMap(item => item.edicoes))
    } catch (error) {
      setErro(error.message || 'Não foi possível carregar o catálogo.')
    } finally {
      setCarregando(false)
    }
  }

  // CARREGAMENTO INICIAL
  useEffect(() => {
    carregarCatalogo()
  }, [])

  // ATUALIZAÇÃO DOS CAMPOS DOS FORMULÁRIOS
  function atualizarAlbum(event) {
    setAlbum({
      ...album,
      [event.target.name]: event.target.value
    })
  }

  function atualizarEdicao(event) {
    setEdicao({
      ...edicao,
      [event.target.name]: event.target.value
    })
  }

  function atualizarFaixa(event) {
    setFaixa({
      ...faixa,
      [event.target.name]: event.target.value
    })
  }

  // CADASTRO DE ÁLBUM
  async function cadastrarAlbum(event) {
    event.preventDefault()
    setErro('')
    setMensagem('')

    try {
      await albumService.cadastrar({
        ...album,
        artistasIds: album.artistasIds.map(Number)
      })

      setMensagem('Álbum cadastrado com sucesso.')

      setAlbum({
        titulo: '',
        genero: '',
        artistasIds: []
      })

      await carregarCatalogo()
    } catch (error) {
      setErro(error.message)
    }
  }

  // CADASTRO DE EDIÇÃO
  async function cadastrarEdicao(event) {
    event.preventDefault()
    setErro('')
    setMensagem('')

    try {
      await edicaoService.cadastrar({
        ...edicao,
        albumId: Number(edicao.albumId),
        numeroEdicao: Number(edicao.numeroEdicao)
      })

      setMensagem('Edição cadastrada com sucesso.')

      setEdicao({
        albumId: '',
        numeroEdicao: '',
        formato: '',
        gravadora: '',
        dataLancamento: ''
      })

      await carregarCatalogo()
    } catch (error) {
      setErro(error.message)
    }
  }

  // CADASTRO DE FAIXA
  async function cadastrarFaixa(event) {
    event.preventDefault()
    setErro('')
    setMensagem('')

    try {
      await faixaService.cadastrar({
        ...faixa,
        albumId: Number(faixa.albumId),
        numeroEdicao: Number(faixa.numeroEdicao),
        ordem: Number(faixa.ordem)
      })

      setMensagem('Faixa cadastrada com sucesso.')

      setFaixa({
        albumId: '',
        numeroEdicao: '',
        titulo: '',
        ordem: '',
        duracao: ''
      })
    } catch (error) {
      setErro(error.message)
    }
  }

  // EXCLUSÃO DE DUPLICIDADE DE ÁLBUM
  async function excluirAlbum(albumItem) {
    const confirmar = window.confirm(
      `Confirma a exclusão do álbum "${albumItem.titulo}"? A API disponibiliza esta operação como exclusão de duplicidade.`
    )

    if (!confirmar) return

    setErro('')
    setMensagem('')

    try {
      await albumService.excluirDuplicidade(albumItem.id, admin.id)

      setMensagem('Álbum removido.')
      await carregarCatalogo()
    } catch (error) {
      setErro(error.message || 'Não foi possível remover o álbum.')
    }
  }

  return (
    <>
      {/* CABEÇALHO DA PÁGINA */}
      <div className="admin-page-heading">
        <h1>Catálogo musical</h1>
        <p>
          Gerencie álbuns, edições e faixas usando as operações disponíveis na API.
        </p>
      </div>

      {/* MENSAGENS DE ERRO E SUCESSO */}
      {erro && (
        <div className="admin-error" role="alert">
          {erro}
        </div>
      )}

      {mensagem && (
        <div className="admin-success" role="status">
          {mensagem}
        </div>
      )}

      {/* FORMULÁRIO DE NOVO ÁLBUM */}
      <section className="admin-panel">
        <h2>Novo álbum</h2>

        <form className="admin-form" onSubmit={cadastrarAlbum}>
          <label className="admin-field">
            Título
            <input
              name="titulo"
              value={album.titulo}
              onChange={atualizarAlbum}
              required
            />
          </label>

          <label className="admin-field">
            Gênero
            <select
              name="genero"
              value={album.genero}
              onChange={atualizarAlbum}
              required
            >
              <option value="">Selecione</option>
              {generos.map(g => (
                <option key={g.codigo} value={g.codigo}>
                  {g.descricao}
                </option>
              ))}
            </select>
          </label>

          <label
            className="admin-field"
            style={{ gridColumn: '1 / -1' }}
          >
            Artistas associados
            <select
              multiple
              value={album.artistasIds}
              onChange={e =>
                setAlbum({
                  ...album,
                  artistasIds: Array.from(
                    e.target.selectedOptions,
                    o => o.value
                  )
                })
              }
            >
              {artistas.map(a => (
                <option key={a.id} value={a.id}>
                  {a.nomeArtistico}
                </option>
              ))}
            </select>

            <small>Use Ctrl para selecionar mais de um artista.</small>
          </label>

          <div className="admin-form-actions">
            <button className="admin-button" type="submit">
              Cadastrar álbum
            </button>
          </div>
        </form>
      </section>

      {/* LISTAGEM DOS ÁLBUNS CADASTRADOS */}
      <section className="admin-panel">
        <h2>Álbuns cadastrados</h2>

        {carregando ? (
          <p className="admin-muted">Carregando catálogo...</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Álbum</th>
                  <th>Gênero</th>
                  <th>Artistas</th>
                  <th>Edições</th>
                  <th>Ação</th>
                </tr>
              </thead>

              <tbody>
                {albuns.map(a => (
                  <tr key={a.id}>
                    <td>{a.id}</td>
                    <td>{a.titulo}</td>
                    <td>{a.genero}</td>
                    <td>
                      {(a.artistas || [])
                        .map(x => x.nomeArtistico)
                        .join(', ') || '—'}
                    </td>
                    <td>{a.edicoes.length}</td>
                    <td>
                      <button
                        type="button"
                        className="admin-button admin-button-secondary"
                        onClick={() => excluirAlbum(a)}
                      >
                        Remover duplicidade
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {!albuns.length && (
              <p className="admin-empty">Nenhum álbum cadastrado.</p>
            )}
          </div>
        )}

        <p className="admin-muted">
          A API oferece GET /api/albuns e DELETE /api/albuns/{'{id}'}?adminId=...;
          a exclusão é apresentada como remoção de duplicidade, conforme o backend.
        </p>
      </section>

      {/* FORMULÁRIO DE NOVA EDIÇÃO */}
      <section className="admin-panel">
        <h2>Nova edição</h2>

        <form className="admin-form" onSubmit={cadastrarEdicao}>
          <label className="admin-field">
            Álbum
            <select
              name="albumId"
              value={edicao.albumId}
              onChange={atualizarEdicao}
              required
            >
              <option value="">Selecione um álbum</option>
              {albuns.map(a => (
                <option key={a.id} value={a.id}>
                  {a.titulo} (ID {a.id})
                </option>
              ))}
            </select>
          </label>

          <label className="admin-field">
            Número da edição
            <input
              type="number"
              min="1"
              name="numeroEdicao"
              value={edicao.numeroEdicao}
              onChange={atualizarEdicao}
              required
            />
          </label>

          <label className="admin-field">
            Formato
            <input
              name="formato"
              value={edicao.formato}
              onChange={atualizarEdicao}
              required
              placeholder="VINIL, CD, DIGITAL..."
            />
          </label>

          <label className="admin-field">
            Gravadora
            <input
              name="gravadora"
              value={edicao.gravadora}
              onChange={atualizarEdicao}
              required
            />
          </label>

          <label className="admin-field">
            Data de lançamento
            <input
              type="date"
              name="dataLancamento"
              value={edicao.dataLancamento}
              onChange={atualizarEdicao}
              required
            />
          </label>

          <div className="admin-form-actions">
            <button
              className="admin-button"
              type="submit"
              disabled={!albuns.length}
            >
              Cadastrar edição
            </button>
          </div>
        </form>

        {/* LISTAGEM DAS EDIÇÕES */}
        {edicoes.length > 0 && (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Álbum</th>
                  <th>Edição</th>
                  <th>Formato</th>
                  <th>Gravadora</th>
                  <th>Lançamento</th>
                </tr>
              </thead>

              <tbody>
                {edicoes.map(e => (
                  <tr key={`${e.albumId}-${e.numeroEdicao}`}>
                    <td>{e.tituloAlbum}</td>
                    <td>{e.numeroEdicao}</td>
                    <td>{e.formato}</td>
                    <td>{e.gravadora}</td>
                    <td>{e.dataLancamento}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* FORMULÁRIO DE NOVA FAIXA */}
      <section className="admin-panel">
        <h2>Nova faixa</h2>

        <form className="admin-form" onSubmit={cadastrarFaixa}>
          <label className="admin-field">
            Álbum
            <select
              name="albumId"
              value={faixa.albumId}
              onChange={e =>
                setFaixa({
                  ...faixa,
                  albumId: e.target.value,
                  numeroEdicao: ''
                })
              }
              required
            >
              <option value="">Selecione um álbum</option>
              {albuns.map(a => (
                <option key={a.id} value={a.id}>
                  {a.titulo}
                </option>
              ))}
            </select>
          </label>

          <label className="admin-field">
            Edição
            <select
              name="numeroEdicao"
              value={faixa.numeroEdicao}
              onChange={atualizarFaixa}
              required
              disabled={!faixa.albumId}
            >
              <option value="">Selecione uma edição</option>

              {(albuns.find(
                a => String(a.id) === String(faixa.albumId)
              )?.edicoes || []).map(e => (
                <option key={e.numeroEdicao} value={e.numeroEdicao}>
                  {e.numeroEdicao} — {e.formato}
                </option>
              ))}
            </select>
          </label>

          <label className="admin-field">
            Título da faixa
            <input
              name="titulo"
              value={faixa.titulo}
              onChange={atualizarFaixa}
              required
            />
          </label>

          <label className="admin-field">
            Ordem
            <input
              type="number"
              min="1"
              name="ordem"
              value={faixa.ordem}
              onChange={atualizarFaixa}
              required
            />
          </label>

          <label className="admin-field">
            Duração
            <input
              name="duracao"
              value={faixa.duracao}
              onChange={atualizarFaixa}
              required
              placeholder="00:03:45"
            />
          </label>

          <div className="admin-form-actions">
            <button
              className="admin-button"
              type="submit"
              disabled={!edicoes.length}
            >
              Cadastrar faixa
            </button>
          </div>
        </form>
      </section>
    </>
  )
}

export default AdminCatalogo
