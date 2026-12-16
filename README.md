# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.


## Correção das páginas de detalhes

As páginas `ArtistaDetalhes.jsx` e `AlbumDetalhe.jsx` consultam agora a API do backend para localizar artistas, álbuns, edições e faixas. Os dados demonstrativos de `src/data/artistas.js` e `src/data/albuns.js` não são mais usados nessas páginas de detalhes. Para visualizar os detalhes, mantenha o backend Java e o PostgreSQL em execução.
