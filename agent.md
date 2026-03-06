# BrothersBurguer API Design - agent.md

## 1. Definição do Projeto e Objetivos
Desenvolvimento de uma API RESTful em Node.js usando JavaScript para gerenciar pedidos de uma hamburgueria. A API persistirá dados em um banco PostgreSQL e envolverá uma camada de transformação de dados entre o request do cliente e o esquema consolidado do banco de dados.

## 2. Consumidores, Casos de Uso e Restrições
- **Consumidores:** Aplicações front-end (web/mobile) da hamburgueria e integrações de PDV.
- **Casos de Uso:**
  - Criar novos pedidos.
  - Consultar detalhes de um pedido específico pelo seu número/ID.
  - Listar todos os pedidos realizados.
  - Atualizar os dados de um pedido existente.
  - Excluir pedidos (soft delete ou physical delete, dependendo da regra de negócio).
- **Restrições/Transformações:** O design exige atuar como uma camada *Anti-Corruption*. O payload recebido da requisição de criação possui nomenclatura e idioma diferentes (PT-BR) da estruturação e padrão estipulados para persistência no banco de dados (EN).

## 3. Estilo de API e Modelagem de Recursos

Seguindo as boas práticas e as diretrizes do **API Design Principles**:

### Endpoints (Rotas)

| Método | Endpoint                    | Tipo        | Descrição |
|--------|-----------------------------|-------------|-------------|
| **POST** | `/order`                    | Obrigatório | Cria um novo pedido recebendo o payload especificado. |
| **GET**  | `/order/:numeroPedido`      | Obrigatório | Retorna os detalhes de um pedido específico com base no ID passado na URL. |
| **GET**  | `/order/list`               | Opcional    | Lista todos os pedidos. *(Nota: Em RESTful estrito, utiliza-se apenas `GET /order`. O endpoint `/order/list` será adotado conforme a especificação do desafio).* |
| **PUT**  | `/order/:numeroPedido`      | Opcional    | Atualiza um pedido específico de acordo com o ID passado na URL. |
| **DELETE**| `/order/:numeroPedido`      | Opcional    | Deleta um pedido pelo número. |

## 4. Transformação de Dados e Mapping

### Payload de Entrada Aceito (Request Body - POST /order)
```json
{
  "numeroPedido": "v10089015vdb-01",
  "valorTotal": 10000,
  "dataCriacao": "2023-07-19T12:24:11.5299601+00:00",
  "items": [
    {
      "idItem": "2434",
      "quantidadeItem": 1,
      "valorItem": 1000
    }
  ]
}
```

### JSON Transformado (Para processamento e modelagem no DB)
```json
{
  "orderId": "v10089016vdb",
  "value": 10000,
  "creationDate": "2023-07-19T12:24:11.529Z",
  "items": [
    {
      "productId": 2434,
      "quantity": 1,
      "price": 1000
    }
  ]
}
```

**Regras de Mapping do DTO:**
- `numeroPedido` (String) mapeado para `orderId` (String). NOTA: Se o comportamento esperado é remover partes do input (ex: "-01"), a regra exata (Regex/Slice) deve ser implementada no controller/service.
- `valorTotal` (Number) mapeado para `value` (Number).
- `dataCriacao` (String Date) formatado e mapeado para `creationDate` UTC ISO 8601 (String/Date).
- Arrays de objetos de `items`:
  - `items[].idItem` mapeado e convertido para `productId` (Number).
  - `items[].quantidadeItem` mapeado para `quantity` (Number).
  - `items[].valorItem` mapeado para `price` (Number).

## 5. Esquema do Banco de Dados PostgreSQL

Tabelas normalizadas e relacionais para persistência.

### Tabela: `Order`
| Coluna | Tipo | Constraint | Descrição |
|--------|------|------------|-----------|
| `orderId` | VARCHAR | PRIMARY KEY | Identificador único do pedido |
| `value` | INTEGER / REAL | NOT NULL | Custo total do pedido |
| `creationDate` | TIMESTAMP | NOT NULL | Data de criação (UTC) |

### Tabela: `Items`
| Coluna | Tipo | Constraint | Descrição |
|--------|------|------------|-----------|
| `id` | SERIAL | PRIMARY KEY | Identificador artificial interno (Opcional/Recomendado)|
| `orderId` | VARCHAR | FOREIGN KEY | Chave estrangeira par a Tabela Order |
| `productId` | INTEGER | NOT NULL | ID do produto/item da hamburgueria |
| `quantity` | INTEGER | NOT NULL | Quantidade selecionada do produto |
| `price` | INTEGER / REAL | NOT NULL | Valor unitário na hora da compra |

*(Nota: Adicionado campo serial `id` na tabela Items como boa prática ou pode-se usar composite primary key formanda por `orderId` e `productId` caso produtos idênticos não sofram split no pedido).*

## 6. Lidando com Erros e Paginação

### Paginação e Filtros
- Para o endpoint `/order/list`, prever o recebimento e tratativa de query params (ex: `?page=1&limit=20`) para evitar queries pesadas que esgotem recursos no banco de dados, caso a volumetria de pedidos expanda.

### Respostas e Status Codes HTTP
- `201 Created`: Pedido importado e transformado com sucesso.
- `200 OK`: Pedido alterado, excluído, retornado com sucesso.
- `400 Bad Request`: JSON de entrada falhou na validação de formato e dados. 
- `404 Not Found`: Número de Pedido especificado não foi localizado no sistema para operações de `GET`, `PUT` ou `DELETE`.
- `422 Unprocessable Entity`: Restrições de banco de dados ou erro semântico de mapeamento.
- `500 Internal Server Error`: Falha na comunicação com o PostgreSQL ou erros genéricos da aplicação Node.

## 7. Documentação
A aplicação implementará o **Swagger (OpenAPI)**. Será servido um swagger-ui num formato estático pelo Node (usualmente acessível em `/api-docs`), onde os consumidores da API podem observar esquemas, fazer requests interativos e entender a transformação das chaves exigidas no body (no idioma nativo do front-end) e os tipos de respostas esperados.

## 8. Autenticação JWT

### Estratégia
A API adota **JSON Web Tokens (JWT)** com o algoritmo padrão HS256. O token é gerado no servidor usando a lib `jsonwebtoken` e assinado com a chave `JWT_SECRET` definida no `.env`.

### Endpoint de Login
`POST /auth/login` — público, sem autenticação.

**Request body:**
```json
{ "username": "admin", "password": "admin123" }
```
**Response:**
```json
{ "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." }
```

### Proteção de Rotas
Apenas o `PUT /order/:numeroPedido` é protegido pelo middleware `authMiddleware.js`. O middleware extrai o token do header HTTP:
```
Authorization: Bearer <token>
```
Retorna `401 Unauthorized` se o token estiver ausente, inválido ou expirado.

### Uso no Swagger UI
1. Executar `POST /auth/login` no Swagger e copiar o token retornado.
2. Clicar em **Authorize 🔒** (canto superior direito).
3. Colar o token no campo `bearerAuth`.
4. Executar qualquer requisição `PUT /order/{numeroPedido}` com autenticação.

### Configuração (.env)
```
JWT_SECRET=brothers_burguer_super_secret_key_2024
JWT_EXPIRES_IN=1h
```

