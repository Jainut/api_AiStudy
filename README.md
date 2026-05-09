# AI Study Assistant

Sistema web completo de assistente de estudos com IA, com chat estilo ChatGPT/Claude, upload de arquivos, histórico de conversas, geração/exportação de documentos e autenticação JWT.

## Stack

- Frontend: React, Vite, TailwindCSS, TypeScript, Axios, TanStack Query, Zustand
- Backend: Node.js, Express, TypeScript, Prisma ORM
- Banco: PostgreSQL, preparado para Supabase PostgreSQL
- Auth: JWT + bcrypt
- Arquivos: Cloudinary
- IA: Google Gemini API, modelo `gemini-2.5-flash`
- Deploy: Frontend em Netlify/Vercel, Backend em Railway/Render

## Estrutura

```txt
backend/
  prisma/
  src/
    config/
    controllers/
    middlewares/
    routes/
    services/
    utils/
frontend/
  src/
    components/
    hooks/
    lib/
    pages/
    store/
    types/
```

## Rodando localmente

1. Instale dependências:

```bash
npm install
```

2. Configure o backend:

```bash
cp backend/.env.example backend/.env
```

3. Configure o frontend:

```bash
cp frontend/.env.example frontend/.env
```

4. Gere o Prisma Client e rode migrações:

```bash
npm run prisma:generate
npm run prisma:migrate
```

5. Inicie tudo:

```bash
npm run dev
```

Backend: `http://localhost:4000`
Frontend: `http://localhost:5173`

## Variáveis de ambiente

Backend:

- `DATABASE_URL`: conexão PostgreSQL/Supabase
- `JWT_SECRET`: segredo forte para JWT
- `GEMINI_API_KEY`: chave da Google Gemini API
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- `FRONTEND_URL`: URL do frontend

Frontend:

- `VITE_API_URL`: URL da API backend

## Deploy

### Banco no Supabase

1. Crie um projeto no Supabase.
2. Copie a connection string PostgreSQL.
3. Configure `DATABASE_URL` no backend.
4. Rode `npx prisma migrate deploy` no provedor do backend.

### Backend no Railway ou Render

1. Crie um serviço Node.js apontando para a pasta `backend`.
2. Configure as variáveis do arquivo `backend/.env.example`.
3. Build command:

```bash
npm install && npm run build && npx prisma generate && npx prisma migrate deploy
```

4. Start command:

```bash
npm start
```

### Frontend na Vercel ou Netlify

1. Aponte o projeto para a pasta `frontend`.
2. Configure `VITE_API_URL` com a URL pública do backend.
3. Build command:

```bash
npm run build
```

4. Publish directory:

```txt
dist
```

## Expansão futura

O schema já inclui campos para plano, limite de mensagens e créditos. Os serviços de IA foram isolados para permitir multi-IA, OCR, geração de imagens e cobrança por créditos sem reescrever a arquitetura principal.
