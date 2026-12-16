import { albumService } from './albumService'
import { artistaService } from './artistaService'
import { edicaoService } from './edicaoService'

// Combina álbuns, artistas e edições consultados diretamente na API.
export async function carregarCatalogo() {
  const [albunsApi, artistasApi] = await Promise.all([albumService.listar(), artistaService.listar()])
  const albuns = await Promise.all((albunsApi || []).map(async (album) => {
    let edicoes = []
    try { edicoes = await edicaoService.listarPorAlbum(album.id) || [] } catch { edicoes = [] }
    const artistas = Array.isArray(album.artistas) ? album.artistas : []
    const datas = edicoes.map(e => e.dataLancamento).filter(Boolean).sort()
    return {
      ...album,
      nomeArtistas: artistas.map(a => a.nomeArtistico).filter(Boolean).join(', ') || 'Artista não informado',
      edicoes,
      formatos: [...new Set(edicoes.map(e => e.formato).filter(Boolean))],
      dataMaisRecente: datas.at(-1) || null,
      ano: datas.length ? Number(datas.at(-1).slice(0, 4)) : null,
    }
  }))
  return { albuns, artistas: artistasApi || [] }
}

export function formatarGenero(genero) {
  const nomes = { MPB:'MPB', POP:'Pop', CLASSIC_ROCK:'Classic Rock', GRUNGE:'Grunge', JAZZ:'Jazz', ROCK:'Rock', METAL:'Metal', ELETRONICA:'Eletrônica' }
  return nomes[genero] || genero || 'Gênero não informado'
}
