# Sistema de Controle de Manutenção de Equipamentos

Sistema web interno para controlar a manutenção de equipamentos, substituindo planilhas. Permite cadastrar equipamentos, categorias, locais e técnicos, abrir e acompanhar ordens de serviço (OS), consultar o histórico de manutenções de cada equipamento e acompanhar os indicadores no dashboard.

Projeto individual do curso de Análise e Desenvolvimento de Sistemas (UNISENAI).

## Funcionalidades

- Login com e-mail e senha (Firebase Authentication), logout e páginas protegidas
- Perfis de acesso: **Administrador** (acesso total) e **Técnico** (consulta equipamentos e atualiza ordens de serviço)
- Dashboard com equipamentos ativos, em manutenção, manutenções preventivas abertas e OS abertas
- CRUD de equipamentos com pesquisa, foto (Supabase Storage) e histórico de manutenções
- CRUD de categorias, locais (com preenchimento de endereço pelo ViaCEP) e técnicos
- Ordens de serviço com protocolo automático (`OS-2026-00001`), mudança de status e conclusão
- Status do equipamento atualizado automaticamente: OS aberta deixa o equipamento "Em manutenção" e, ao concluir todas, ele volta para "Ativo"
- Gestão de usuários (somente administradores)

## Tecnologias

| Camada | Tecnologia |
|---|---|
| Front-end | HTML5, CSS3, Bootstrap 5.3, JavaScript ES6+ |
| Back-end | Node.js 22 + Express 5 (CommonJS), arquitetura em camadas (routes, controllers, services) |
| Banco de dados | Supabase PostgreSQL |
| ORM | Prisma 6.19.3 |
| Autenticação | Firebase Authentication + Firebase Admin (`verifyIdToken`) |
| Arquivos | Supabase Storage |
| API externa | ViaCEP |
| Testes | Postman |
| Deploy | Render (back-end) e Firebase Hosting (front-end) |

## Estrutura de pastas

```
Maintenance-System/
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   └── schema.prisma
│   ├── src/
│   │   ├── controllers/
│   │   ├── database/
│   │   ├── middlewares/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── firebaseAdmin.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── css/
│   ├── js/
│   ├── pages/
│   └── index.html
├── firebase.json
└── README.md
```

## Como executar localmente

Pré-requisitos: Node.js 22 LTS (ou 20.19+), conta no Supabase e projeto no Firebase.

1. Clone o repositório e entre na pasta do back-end:

```
git clone https://github.com/felipevailoes-ship-it/Maintenance-System.git
cd Maintenance-System/backend
```

2. Copie o `.env.example` para `.env` e preencha os valores. Baixe a chave da conta de serviço do Firebase (Configurações do projeto > Contas de serviço > Gerar nova chave privada) e salve como `backend/serviceAccountKey.json`.

3. Instale as dependências, gere o Prisma Client e aplique as migrations:

```
npm install
npm run build
npm run migrate
```

4. Inicie a API:

```
npm start
```

A API sobe em `http://localhost:3000`. Teste em `http://localhost:3000/health`.

5. Abra o `frontend/index.html` com a extensão Live Server do VS Code.

O primeiro acesso de um e-mail listado em `ADMIN_EMAILS` recebe o perfil de Administrador. Os demais usuários entram como Técnico.

## Rotas da API

Todas as rotas, exceto `/health`, exigem o header `Authorization: Bearer <ID_TOKEN_DO_FIREBASE>`.

| Método | Rota | Perfil |
|---|---|---|
| GET | `/health` | Público |
| GET | `/users/me` | Qualquer usuário logado |
| GET | `/dashboard` | Qualquer usuário logado |
| GET | `/equipments`, `/equipments/:id`, `/equipments/:id/history` | Qualquer usuário logado |
| POST, PUT, DELETE | `/equipments`, `/equipments/:id` | Administrador |
| POST | `/equipments/:id/photo` (multipart, campo `photo`) | Administrador |
| GET | `/categories`, `/locations`, `/technicians` (e `/:id`) | Qualquer usuário logado |
| POST, PUT, DELETE | `/categories`, `/locations`, `/technicians` | Administrador |
| GET | `/work-orders`, `/work-orders/:id` | Qualquer usuário logado |
| PUT | `/work-orders/:id/status`, `/work-orders/:id/complete` | Administrador e Técnico |
| POST, PUT, DELETE | `/work-orders`, `/work-orders/:id` | Administrador |
| GET, POST, PUT, DELETE | `/users`, `/users/:id` | Administrador |

## Deploy

- **Back-end (Render):** Web Service com Root Directory `backend`, Build Command `npm install && npm run build`, Start Command `npm start`, variáveis do `.env.example` e a chave do Firebase como Secret File.
- **Front-end (Firebase Hosting):** `firebase deploy --only hosting` na raiz do projeto, publicando a pasta `frontend`.

## Uso de Inteligência Artificial

O desenvolvimento contou com apoio de IA (Claude), com autorização do professor devido ao prazo. Todo o código foi revisado e compreendido pelo autor.

## Autor

Felipe Fussieger