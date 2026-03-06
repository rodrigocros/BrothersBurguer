# BrothersBurguer API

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
│   └── connection.js       # Conexão PostgreSQL
└── swagger.json            # Spec OpenAPI 3.0
docker-compose.yml          # Configuração do Postgres
init.sql                    # Script de criação das tabelas
```
