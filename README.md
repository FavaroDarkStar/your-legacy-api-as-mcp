# your-legacy-api-as-mcp

Projeto de estudos da pós-graduação em **Engenharia de Software com IA Aplicada** (UniPDS), disciplina **Model Context Protocol (MCP)**, **módulo 5**.

No material da disciplina, este módulo é a Unidade 5, *Transformando Sistemas Legados em Servidores MCP*. O ponto de partida foi o template da aula. O que está neste repositório é o concluído em aula: a API legada de clientes e o servidor MCP que a expõe, com tools, resource, prompt e testes com um cliente MCP.

## O que tem aqui

| Pasta | Papel |
|---|---|
| `nodejs-fastify-mongodb-crud` | API REST de clientes em Node.js, Fastify e MongoDB. É o sistema legado. |
| `customers-mcp-template` | Servidor MCP em stdio que conversa com essa API. |

A tool `get_customer` consulta a API pelo `_id`. Nome e telefone são filtrados na camada de serviço, em cima da listagem.

| Capacidade | Nome | Descrição |
|---|---|---|
| Tool | `list_customers` | Lista os clientes |
| Tool | `create_customers` | Cria um cliente com nome e telefone |
| Tool | `get_customer` | Busca por `_id`, nome ou telefone |
| Tool | `update_customer` | Atualiza nome e/ou telefone pelo `_id` |
| Tool | `delete_customer` | Remove um cliente pelo `_id` |
| Resource | `customers://api-info` | Descreve a API REST que o servidor encapsula |
| Prompt | `find_customer_prompt` | Pede ao agente para achar um cliente com `get_customer` ou `list_customers` |

O servidor MCP chama `http://localhost:9999/v1`. A API precisa estar no ar antes do servidor e dos testes do MCP.

## API legada

Requisitos: Docker e Node.js v20.11.0 (campo `engines` de `nodejs-fastify-mongodb-crud/package.json`).

```bash
cd nodejs-fastify-mongodb-crud
npm ci
npm run docker:infra:up
```

Isso sobe o MongoDB e a API em `http://localhost:9999`. Os endpoints e os exemplos de `curl` estão no README dessa pasta.

Os scripts `start` e `test` dessa API definem `DB_NAME` e `NODE_ENV` na forma do bash. No Windows, o caminho da aula é o `docker:infra:up`.

## Servidor MCP

Requisitos: Node.js v24.14.0 (campo `engines` de `customers-mcp-template/package.json`). O TypeScript roda direto no Node, sem etapa de build.

```bash
cd customers-mcp-template
npm install
```

### Usar no VS Code

A configuração já está em `customers-mcp-template/.vscode/mcp.json`, com o servidor `customers-mcp`. Abra essa pasta como workspace, recarregue a janela e use o Copilot Chat em modo Agent:

```text
Liste os clientes
```

```text
Crie um cliente chamado Maria Teste com o telefone 555000111
```

```text
Mostre o resource customers://api-info
```

### MCP Inspector

Na pasta `customers-mcp-template`:

```bash
npm run mcp:inspect
```

Abre o inspector em `http://localhost:5173`, já conectado ao servidor, para exercitar tools, resources e prompts.

### Testes

Com a API em `http://localhost:9999`:

```bash
npm test
```

```bash
npm run test:dev
```

O cliente de teste sobe o servidor por stdio. A suíte cobre:

- listar clientes
- criar um cliente e buscá-lo
- atualizar um cliente
- apagar um cliente
- listar o resource `customers://api-info`
- buscar o prompt `find_customer_prompt`

## Estrutura do servidor MCP

```text
customers-mcp-template/
  .vscode/mcp.json                         servidor no VS Code
  src/index.ts                             sobe o servidor no transporte stdio
  src/mcp/server.ts                        registra tools, resource e prompt
  src/mcp/tools/                           list, create, get, update e delete
  src/mcp/resources/apiInfo.ts             resource customers://api-info
  src/mcp/prompts/findCustomer.ts          prompt de busca
  src/domain/customer.ts                   schemas Zod do cliente
  src/application/customerService.ts       regras, inclusive a busca por nome e telefone
  src/infrastructure/customerHttpClient.ts chamadas HTTP para a API legada
  tests/helpers.ts                         cliente MCP usado nos testes
  tests/                                   tools, resource e prompt
```

## Scripts do servidor MCP

| Script | Descrição |
|---|---|
| `npm start` | Sobe o servidor (uso pelos clientes MCP) |
| `npm run start:dev` | Sobe com watch e inspector do Node |
| `npm test` | Roda os testes uma vez |
| `npm run test:dev` | Roda os testes em watch, com debugger |
| `npm run mcp:inspect` | Abre o MCP Inspector |
