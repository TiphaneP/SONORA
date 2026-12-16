
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Disc3 } from 'lucide-react'

import Sidebar from '../components/Sidebar'
import { usuarioService } from '../services/usuarioService'
import { colecaoService } from '../services/colecaoService'

import './ColecaoPublica.css'

function ColecaoPublica() {

  // Obtém o ID do usuário pela URL
  const { id } = useParams()

  // Estados do componente
  const [usuario, setUsuario] = useState(null)
  const [colecoes, setColecoes] = useState([])
  const [itens, setItens] = useState({})
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')

  // Carrega os dados públicos do usuário
  useEffect(() => {
    let ativo = true

    ;(async () => {
      try {
        // Busca todos os usuários
        const users = await usuarioService.listarTodos()

        // Localiza o usuário pelo ID recebido na URL
        const u = users.find(
          x => String(x.id) === String(id)
        )

        if (!u) {
          throw new Error('Usuário não encontrado.')
        }

        // Busca as coleções públicas do usuário
        const cs = await colecaoService.listarPublicasDoUsuario(id)

        // Busca os álbuns de cada coleção
        const pairs = await Promise.all(
          (cs || []).map(async c => [
            c.id,
            await colecaoService.listarAlbuns(c.id)
          ])
        )

        // Atualiza os estados com os dados recebidos
        if (ativo) {
          setUsuario(u)
          setColecoes(cs || [])
          setItens(Object.fromEntries(pairs))
        }

      } catch (e) {
        if (ativo) {
          setErro(
            e.message || 'Não foi possível carregar as coleções.'
          )
        }

      } finally {
        if (ativo) {
          setCarregando(false)
        }
      }
    })()

    // Evita atualizar os estados após desmontar o componente
    return () => {
      ativo = false
    }
  }, [id])

  // Monta o nome completo do usuário
  const nome = usuario
    ? `${usuario.primeiroNome || ''} ${usuario.sobrenome || ''}`.trim()
    : ''

  return (
    <div className="public-collection-layout">
      <Sidebar />

      <main className="public-collection-content">

        {/* Link para voltar à comunidade */}
        <Link to="/comunidade" className="public-back">
          <ArrowLeft size={16} />
          Voltar à comunidade
        </Link>

        {/* Estados de carregamento e erro */}
        {carregando ? (

          <h2>Carregando coleções...</h2>

        ) : erro ? (

          <h2>{erro}</h2>

        ) : (

          <>
            {/* Identificação do usuário */}
            <span className="public-eyebrow">
              COLEÇÕES PÚBLICAS DA COMUNIDADE
            </span>

            <h1>{nome || usuario.user}</h1>

            <p>@{usuario.user}</p>

            {/* Lista de coleções públicas */}
            {colecoes.length ? (

              colecoes.map(c => (
                <section key={c.id}>

                  <h2>{c.nome}</h2>

                  {c.descricao && (
                    <p>{c.descricao}</p>
                  )}

                  {/* Álbuns cadastrados na coleção */}
                  <div className="public-album-list">
                    {(itens[c.id] || []).map(a => (

                      <Link
                        className="public-album-card"
                        to={`/albuns/${a.albumId}`}
                        key={a.albumId}
                      >
                        <div>
                          <Disc3 size={23} />
                        </div>

                        <strong>{a.tituloAlbum}</strong>

                        <span>
                          {a.generoAlbum || 'Álbum'}
                        </span>

                      </Link>
                    ))}
                  </div>

                </section>
              ))

            ) : (

              <p>
                Este usuário ainda não possui coleções públicas com álbuns.
              </p>

            )}
          </>
        )}

      </main>
    </div>
  )
}

export default ColecaoPublica
