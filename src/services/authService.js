import { usuarioService } from './usuarioService'

// Mantém os dados do usuário autenticado em um único lugar.
const CHAVE_USUARIO = 'sonoraUsuario'

export function obterUsuarioLogado() {
  try {
    const usuarioSalvo =
      localStorage.getItem(CHAVE_USUARIO) ||
      sessionStorage.getItem(CHAVE_USUARIO)

    return usuarioSalvo ? JSON.parse(usuarioSalvo) : null
  } catch {
    return null
  }
}

export function salvarUsuarioLogado(usuario, lembrar = false) {
  // A opção "lembrar" define se a sessão permanece após fechar o navegador.
  const armazenamento = lembrar ? localStorage : sessionStorage
  armazenamento.setItem(CHAVE_USUARIO, JSON.stringify(usuario))
}

export function encerrarSessao() {
  localStorage.removeItem(CHAVE_USUARIO)
  sessionStorage.removeItem(CHAVE_USUARIO)
}

export async function autenticarUsuario(email, senha, lembrar = false) {
  const usuario = await usuarioService.login({ email, senha })

  if (!usuario || !usuario.id || !usuario.role) {
    throw new Error('A resposta do servidor não contém os dados esperados do usuário.')
  }

  salvarUsuarioLogado(usuario, lembrar)
  return usuario
}
