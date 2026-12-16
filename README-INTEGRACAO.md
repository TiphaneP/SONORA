# Integração React + API Java — SONORA

## 1. Configurar a URL da API

Na raiz do projeto, crie um arquivo `.env`:

```env
VITE_API_URL=http://localhost:8080
```

A URL presume que o Spring Boot esteja executando na porta 8080. Confirme a porta com quem mantém o backend.

Se o backend estiver em outro computador, `localhost` não serve: use o endereço IP da máquina que executa o Java, por exemplo `http://192.168.0.10:8080`, e confirme que a API aceita conexões da rede.

## 2. Serviços criados

Os arquivos em `src/services` correspondem aos Controllers identificados no backend enviado:
- `usuarioService.js`: cadastro, login e listagem de usuários.
- `artistaService.js`: listagem, cadastro de artista solo/banda e status de banda.
- `albumService.js`: cadastro, gêneros e busca por gênero.
- `edicaoService.js`: cadastro e consulta de edições por álbum.
- `faixaService.js`: cadastro, tracklist e duração total.
- `colecaoService.js`: criação, adição/remoção de álbuns e consultas.
- `dashboardService.js`: estatísticas gerais.

## 3. Endpoints ainda não encontrados no backend analisado

- `GET /api/albuns` para listagem geral de álbuns.
- Controller para operações de seguir/deixar de seguir.
- Endpoints para sugestões de artistas.
- Endpoint para atualizar dados do perfil.

Não chame esses endpoints no frontend até confirmar que foram adicionados.

## 4. Observações

- O backend precisa estar em execução e conectado ao PostgreSQL.
- A configuração CORS precisa permitir a origem do Vite (normalmente `http://localhost:5173`).
- O login retornado pelo backend inclui `role` (`ADMIN` ou `USUARIO`), mas o backend não implementa token de sessão. O role pode orientar a navegação da demonstração, mas não substitui autorização segura no servidor.
- Os serviços foram preparados com base nos Controllers e DTOs do ZIP recebido. A integração nas páginas deve ser feita gradualmente e testada com a API real.
