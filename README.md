# BrothersBurguer API

Uma API RESTful em Node.js com Express e PostgreSQL para gerenciar pedidos de hambúrguer.

## Principais Tecnologias
- **Node.js** com **Express**
- **PostgreSQL** para o banco de dados relacional
- **Swagger** para documentação da API
- **Docker & Docker Compose** para gerenciar o banco localmente

## Funcionalidades
A API inclui endpoints para:
- Criar novos pedidos (`POST /pedido`)
- Consultar pedidos e itens (`GET /pedido` & `GET /pedido/:id`)
- Atualizar status ou itens do pedido (`PUT /pedido/:id`)
- Deletar um pedido (`DELETE /pedido/:id`)

## Como Executar Localmente

### Pré-requisitos
- [Node.js](https://nodejs.org/) (versão 18+)
- [Docker](https://www.docker.com/) e Docker Compose

### Passos

1. Inicie o banco de dados PostgreSQL usando o Docker Compose:
   ```bash
   docker-compose up -d
   ```
2. Instale as dependências:
   ```bash
   npm install
   ```
3. Inicie a aplicação (modo de desenvolvimento):
   ```bash
   npm run dev
   ```
   *Ou apenas `npx nodemon src/index.js`*

A API estará rodando em `http://localhost:3000`.

## Documentação (Swagger)
Acesse a documentação interativa da API em:
`http://localhost:3000/api-docs`

## Estrutura de Pastas
- `src/controllers`: Lógica de controle de requisições.
- `src/services`: Regras de negócio.
- `src/routes`: Definição das rotas e mapeamento para os controllers.
- `src/database`: Conexão com o banco de dados PostgreSQL (`pg`).
- `docker-compose.yml`: Configuração do contêiner do Postgres.
- `init.sql`: Script de criação das tabelas inicias do banco.
