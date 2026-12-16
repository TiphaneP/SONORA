
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  UserRound,
  Mail,
  MapPin,
  CalendarDays,
  Disc3,
  Heart
} from 'lucide-react'

import Sidebar from '../components/Sidebar'
import { obterUsuarioLogado } from '../services/authService'
import { colecaoService } from '../services/colecaoService'

import './Perfil.css'

function Perfil() {

  // Obtém os dados do usuário logado
  const usuario = obterUsuarioLogado()

  // Estados das coleções e dos álbuns
  const [colecoes, setColecoes] = useState([])
  const [albunsPorColecao, setAlbunsPorColecao] = useState({})
  const [carregandoColecao, setCarregandoColecao] = useState(true)
  const [erroColecao, setErroColecao] = useState('')

  // Carrega as coleções e os álbuns do usuário
  useEffect(() => {
    let ativo = true

    async function carregarAcervo() {

      // Verifica se existe um usuário logado
      if (!usuario?.id) {
        setCarregandoColecao(false)
        return
      }

      try {
        // Busca as coleções do usuário
        const lista = await colecaoService.listarDoUsuario(usuario.id)

        const colecoesUsuario = Array.isArray(lista) ? lista : []

        // Busca os álbuns de cada coleção
        const resultados = await Promise.all(
          colecoesUsuario.map(async (colecao) => {
            try {
              return [
                colecao.id,
                await colecaoService.listarAlbuns(colecao.id)
              ]
            } catch {
              return [colecao.id, []]
            }
          })
        )

        // Atualiza os estados com os dados recebidos
        if (ativo) {
          setColecoes(colecoesUsuario)
          setAlbunsPorColecao(Object.fromEntries(resultados))
        }

      } catch (erro) {
        if (ativo) {
          setErroColecao(
            erro.message || 'Não foi possível carregar suas coleções.'
          )
        }

      } finally {
        if (ativo) {
          setCarregandoColecao(false)
        }
      }
    }

    carregarAcervo()

    // Evita atualizar o estado após a desmontagem do componente
    return () => {
      ativo = false
    }
  }, [usuario?.id])

  // Verifica se existe um usuário logado
  if (!usuario) {
    return (
      <div className="perfil-layout">
        <Sidebar />

        <main className="perfil-content">
          <h1>Sessão não encontrada</h1>

          <p>Entre novamente para consultar seu perfil.</p>

          <Link to="/">Voltar ao login</Link>
        </main>
      </div>
    )
  }

  // Organiza as informações do usuário
  const nome = `${usuario.primeiroNome || ''} ${usuario.sobrenome || ''}`
    .trim() || usuario.user

  const localidade = [
    usuario.cidade,
    usuario.estado,
    usuario.pais
  ].filter(Boolean).join(', ')

  // Calcula a quantidade total de álbuns nas coleções
  const totalAlbuns = Object.values(albunsPorColecao).reduce(
    (total, lista) =>
      total + (Array.isArray(lista) ? lista.length : 0),
    0
  )

  return (
    <div className="perfil-layout">
      <Sidebar />

      <main className="perfil-content">

        {/* Cabeçalho do perfil */}
        <header className="perfil-heading">
          <div>
            <span className="perfil-eyebrow">
              SUA IDENTIDADE MUSICAL
            </span>

            <h1>Meu perfil</h1>

            <p>Informações da conta cadastrada no SONORA.</p>
          </div>
        </header>

        {/* Identificação do usuário */}
        <section className="perfil-hero">

          <div className="perfil-avatar-wrap">
            <div className="perfil-avatar perfil-avatar-placeholder">
              {nome.charAt(0).toUpperCase()}
            </div>
          </div>

          <div className="perfil-identidade">
            <h2>{nome}</h2>

            <span>@{usuario.user}</span>

            <p>Membro do SONORA</p>
          </div>

          <div className="perfil-since">
            {usuario.role || 'USUARIO'}
          </div>

        </section>

        {/* Dados da conta */}
        <section className="perfil-edit-form">
          <h2>Dados da conta</h2>

          <p>
            <UserRound size={17} />
            Nome: {nome}
          </p>

          <p>
            <Mail size={17} />
            E-mail: {usuario.email}
          </p>

          <p>
            <MapPin size={17} />
            Localidade: {localidade || 'Não informada'}
          </p>

          <p>
            <CalendarDays size={17} />
            Data de nascimento: {usuario.dataNasc || 'Não informada'}
          </p>

          <p className="perfil-empty">
            Nesta versão, o backend não disponibiliza operações
            para editar os dados do perfil ou enviar foto...
          </p>
        </section>

        {/* Cabeçalho das coleções */}
        <section className="perfil-collection-heading">
          <div>
            <span className="perfil-eyebrow">MEU ACERVO</span>

            <h2>Minhas coleções</h2>

            <p>
              <Heart size={14} />
              {colecoes.length} coleções · {totalAlbuns} álbuns cadastrados
            </p>
          </div>

          <Link to="/colecao">
            Gerenciar coleção
          </Link>
        </section>

        {/* Exibição das coleções */}
        {carregandoColecao ? (

          <div className="perfil-empty">
            Carregando seu acervo...
          </div>

        ) : erroColecao ? (

          <div className="perfil-empty">
            {erroColecao}
          </div>

        ) : colecoes.length ? (

          <div className="perfil-colecoes-lista">
            {colecoes.map((colecao) => (

              <section
                className="perfil-colecao-item"
                key={colecao.id}
              >

                {/* Informações da coleção */}
                <div className="perfil-colecao-titulo">
                  <div>
                    <h3>{colecao.nome}</h3>

                    {colecao.descricao && (
                      <p>{colecao.descricao}</p>
                    )}
                  </div>

                  <span>
                    {colecao.visibilidade === 'PUBLICA'
                      ? 'Pública'
                      : 'Privada'}
                  </span>
                </div>

                {/* Álbuns cadastrados na coleção */}
                {(albunsPorColecao[colecao.id] || []).length ? (

                  <div className="perfil-album-grid">
                    {albunsPorColecao[colecao.id].map((album) => (

                      <Link
                        className="perfil-album-card"
                        to={`/albuns/${album.albumId}`}
                        key={`${colecao.id}-${album.albumId}`}
                      >

                        <div className="perfil-album-cover">
                          <span className="perfil-capa-marca">
                            SONORA
                          </span>

                          <div className="perfil-vinil">
                            <div className="perfil-vinil-centro"></div>
                          </div>
                        </div>

                        <strong>{album.tituloAlbum}</strong>

                        <span>
                          {album.generoAlbum || 'Álbum'}
                        </span>

                      </Link>
                    ))}
                  </div>

                ) : (

                  <p className="perfil-colecao-vazia">
                    Esta coleção ainda não possui álbuns.
                  </p>

                )}

              </section>
            ))}
          </div>

        ) : (

          /* Mensagem quando o usuário não possui coleções */
          <div className="perfil-empty">
            <Disc3 size={24} />

            <p>Você ainda não criou coleções.</p>

            <Link to="/colecao">
              Criar minha primeira coleção
            </Link>
          </div>

        )}

      </main>
    </div>
  )
}

export default Perfil
