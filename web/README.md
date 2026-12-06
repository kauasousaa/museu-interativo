# Museu Gamificado da Evolução do Software — Web

Front-end do jogo (React + TypeScript + Vite). A API Spring Boot fica em `../backend`.

A execução dos dois projetos, os endpoints e o modelo das interações estão no `README.md` da raiz.

## Executar

```bash
npm install
npm run dev
```

O Vite sobe em `http://localhost:5173` e encaminha `/api` para `http://localhost:8080`.

## Scripts

- `npm run dev` — servidor de desenvolvimento
- `npm run build` — checagem de tipos e build de produção
- `npm run preview` — serve o build
- `npm run lint` — Oxlint
