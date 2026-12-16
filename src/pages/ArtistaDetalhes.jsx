
import { useEffect, useMemo, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Disc3, Music2, Users } from 'lucide-react'
import Sidebar from '../components/Sidebar'
import { artistaService } from '../services/artistaService'
import { albumService } from '../services/albumService'
import './ArtistaDetalhes.css'

function ArtistaDetalhes() {
  const { id } = useParams()

  // ESTADOS DA PÁGINA
  const [artista, setArtista] = useState(null)
  const [albuns, setAlbuns] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')

  // CARREGAMENTO DOS DADOS DO ARTISTA E DOS ÁLBUNS
  useEffect(() => {
    let ativo = true

    async function carregarDetalhes() {
      setCarregando(true)
      setErro('')

      try {
        // O backend disponibiliza a listagem de artistas, não uma rota de detalhe por ID.
        // Por isso, localizamos o registro real na resposta da API.
        const [listaArtistas, listaAlbuns] = await Promise.all([
          artistaService.listar(),
          albumService.listar(),
        ])

        const artistasApi = Array.isArray(listaArtistas) ? listaArtistas : []
        const albunsApi = Array.isArray(listaAlbuns) ? listaAlbuns : []

        const encontrado = artistasApi.find(
          (item) => Number(item.id) === Number(id)
        )

        if (ativo) {
          setArtista(encontrado || null)

          setAlbuns(
            albunsApi.filter((album) =>
              (Array.isArray(album.artistas) ? album.artistas : [])
                .some((artistaAlbum) => Number(artistaAlbum.id) === Number(id))
            )
          )
        }
      } catch (e) {
        if (ativo) {
          setErro(e.message || 'Não foi possível carregar os dados do artista.')
        }
      } finally {
        if (ativo) setCarregando(false)
      }
    }

    carregarDetalhes()

    return () => {
      ativo = false
    }
  }, [id])

  // INFORMAÇÕES DO ARTISTA
  const nome = artista?.nomeArtistico || 'Artista sem nome'
  const inicial = nome.charAt(0).toLocaleUpperCase('pt-BR')
  const tipo = artista?.tipo === 'BANDA' ? 'Banda' : 'Artista solo'

  // ORDENAÇÃO DA DISCOGRAFIA
  const albunsOrdenados = useMemo(
    () =>
      [...albuns].sort((a, b) =>
        (a.titulo || '').localeCompare(b.titulo || '', 'pt-BR')
      ),
    [albuns]
  )

  // ESTADO DE CARREGAMENTO
  if (carregando) {
    return (
      <div className="artists-container">
        <Sidebar />
        <main className="artist-details-content">
          <p>Carregando artista...</p>
        </main>
      </div>
    )
  }

  // TRATAMENTO DE ERRO
  if (erro) {
    return (
      <div className="artists-container">
        <Sidebar />
        <main className="artist-details-content">
          <h2>Não foi possível carregar o artista</h2>
          <p>{erro}</p>
          <Link to="/artistas">Voltar para artistas</Link>
        </main>
      </div>
    )
  }

  // ARTISTA NÃO ENCONTRADO
  if (!artista) {
    return (
      <div className="artists-container">
        <Sidebar />
        <main className="artist-details-content">
          <h2>Artista não encontrado</h2>
          <p>Não existe um artista com esse identificador no catálogo.</p>
          <Link to="/artistas">Voltar para artistas</Link>
        </main>
      </div>
    )
  }

  return (
    <div className="artists-container">
      <Sidebar />

      <main className="artist-details-content">

        {/* NAVEGAÇÃO DE VOLTA */}
        <Link to="/artistas" className="back-link">
          <ArrowLeft size={18} />
          Voltar para artistas
        </Link>

        {/* PERFIL DO ARTISTA */}
        <section className="artist-profile">
          <div className="artist-profile-avatar">
            <span>{inicial}</span>
          </div>

          <div className="artist-profile-info">
            <span className="artist-genre-tag">{tipo}</span>
            <h1>{nome}</h1>

            <p>
              {artista.nacionalidade || 'Nacionalidade não informada'}
            </p>

            {/* ESTATÍSTICAS DO ARTISTA */}
            <div className="artist-profile-stats">
              <div>
                <Disc3 size={20} />
                <strong>{albuns.length}</strong>
                <span>Álbuns no SONORA</span>
              </div>

              <div>
                <Music2 size={20} />
                <strong>{artista.anoInicioCarreira || '—'}</strong>
                <span>Início da carreira</span>
              </div>

              <div>
                <Users size={20} />
                <strong>{tipo}</strong>
                <span>Categoria</span>
              </div>
            </div>
          </div>
        </section>

        {/* BIOGRAFIA E INFORMAÇÕES ADICIONAIS */}
        {(artista.biografia || artista.nomeCivil || artista.dataNascimento) && (
          <section className="artist-biography">
            <h2>Sobre o artista</h2>

            {artista.nomeCivil && (
              <p>
                <strong>Nome civil:</strong> {artista.nomeCivil}
              </p>
            )}

            {artista.dataNascimento && (
              <p>
                <strong>Data de nascimento:</strong> {artista.dataNascimento}
              </p>
            )}

            {artista.biografia && <p>{artista.biografia}</p>}
          </section>
        )}

        {/* DISCOGRAFIA DO ARTISTA */}
        <section className="artist-discography">
          <div className="artist-discography-heading">
            <div>
              <h2>Discografia</h2>
              <p>Álbuns associados a este artista no catálogo.</p>
            </div>

            <span>
              {albuns.length} {albuns.length === 1 ? 'álbum' : 'álbuns'}
            </span>
          </div>

          {albunsOrdenados.length ? (
            <div className="artist-albums-grid">
              {albunsOrdenados.map((album) => (
                <Link
                  to={`/albuns/${album.id}`}
                  className="artist-album-card"
                  key={album.id}
                >
                  <div className="artist-album-record">
                    <Disc3 size={42} />
                  </div>

                  <div>
                    <h3>{album.titulo}</h3>
                    <p>{album.genero || 'Gênero não informado'}</p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="artist-discography-empty">
              <Disc3 size={38} />
              <h3>Nenhum álbum associado</h3>
              <p>
                Este artista ainda não possui álbuns vinculados no catálogo SONORA.
              </p>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

export default ArtistaDetalhes
