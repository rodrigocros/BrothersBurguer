# BrothersBurguer API

[![CI](https://github.com/rodrigocros/BrothersBurguer/actions/workflows/ci.yml/badge.svg)](https://github.com/rodrigocros/BrothersBurguer/actions/workflows/ci.yml)
[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/rodrigocros/BrothersBurguer)

Uma API RESTful em Node.js com Express e PostgreSQL para gerenciar pedidos de hambúrguer.


## Principais Tecnologias
- **Node.js** com **Express**
- **PostgreSQL** como banco de dados relacional
- **Swagger UI** para documentação interativa da API
- **JWT (JSON Web Token)** para autenticação de rotas protegidas
- **Docker & Docker Compose** para o banco de dados local

## Funcionalidades

### Pedidos (público)
| Método | Rota | Descrição |
|--------|------|-----------|
| POST   | `/order` | Cria novo pedido |
| GET    | `/order/list` | Lista todos os pedidos |
| GET    | `/order/:numeroPedido` | Busca pedido por ID |
| DELETE | `/order/:numeroPedido` | Deleta um pedido |

### Pedidos (protegido com JWT 🔒)
| Método | Rota | Descrição |
|--------|------|-----------|
| PUT    | `/order/:numeroPedido` | Atualiza um pedido — **requer token JWT** |

### Autenticação
| Método | Rota | Descrição |
|--------|------|-----------|
| POST   | `/auth/login` | Realiza login e retorna o token JWT |

## Como Executar Localmente

### Pré-requisitos
- [Node.js](https://nodejs.org/) 18+
- [Docker](https://www.docker.com/) e Docker Compose

### Passos

1. Inicie o PostgreSQL com Docker:
   ```bash
   docker-compose up -d
   ```
2. Instale as dependências:
   ```bash
   npm install
   ```
3. Inicie em modo de desenvolvimento:
   ```bash
   npx nodemon src/index.js
   ```

API disponível em `http://localhost:3000`.

## Autenticação JWT

O endpoint `PUT /order/:numeroPedido` requer autenticação via token JWT.

### Como obter o token pelo Swagger

1. Acesse `http://localhost:3000/api-docs`
2. Execute `POST /auth/login` com as credenciais de demonstração:
   ```json
   { "username": "admin", "password": "admin123" }
   ```
3. Copie o `token` da resposta.
4. Clique em **Authorize 🔒** (canto superior direito do Swagger).
5. Cole o token no campo `bearerAuth` e confirme.
6. Agora você pode executar o `PUT /order/{numeroPedido}` autenticado.

### Como usar via cURL/Postman
```bash
# 1. Obter token
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'

# 2. Usar em requisição protegida
curl -X PUT http://localhost:3000/order/v10089015vdb \
  -H "Authorization: Bearer <seu-token>" \
  -H "Content-Type: application/json" \
  -d '{ ... }'
```

## Documentação (Swagger)
`http://localhost:3000/api-docs`

## Deploy na Render

O projeto inclui um `render.yaml` (Blueprint) que configura automaticamente o Web Service e o banco de dados PostgreSQL na Render.

### Passos para o deploy

1. Faça um fork ou use o botão **Deploy to Render** no topo do README.
2. Conecte seu repositório GitHub ao Render.
3. A Render detecta o `render.yaml` e provisiona automaticamente:
   - 🟢 **Web Service** — API Node.js
   - 🐘 **PostgreSQL** — banco de dados gerenciado
4. As variáveis de ambiente do banco são injetadas automaticamente.
5. O `JWT_SECRET` é gerado automaticamente pela Render.
6. Na inicialização, o servidor cria as tabelas automaticamente via `src/database/migrate.js`.

### CI/CD com GitHub Actions

O arquivo `.github/workflows/ci.yml` executa um **syntax check** em todo push e pull request. O deploy na Render é feito automaticamente a cada push na `main`.

## Estrutura de Pastas
```
src/
├── controllers/
│   ├── authController.js   # Login e geração de JWT
│   └── orderController.js  # CRUD de pedidos
├── middleware/
│   └── authMiddleware.js   # Validação de token JWT
├── routes/
│   ├── authRoutes.js       # POST /auth/login
│   └── orderRoutes.js      # Rotas de pedidos (PUT protegido)
├── services/
│   └── orderService.js     # Regras de negócio e mapeamento
├── database/
│   ├── connection.js       # Conexão PostgreSQL
│   └── migrate.js          # Executa init.sql na inicialização
└── swagger.json            # Spec OpenAPI 3.0
render.yaml                 # Blueprint para deploy na Render
docker-compose.yml          # Configuração do Postgres local
init.sql                    # DDL das tabelas
.env.example                # Variáveis de ambiente necessárias
.github/workflows/ci.yml   # Pipeline de CI (GitHub Actions)
```

