# your-legacy-api-as-mcp

Projeto de estudos da pós-graduação em **Engenharia de Software com IA Aplicada** (UniPDS), disciplina **Model Context Protocol (MCP)**, **módulo 5**.

No material da disciplina, este módulo é a Unidade 5, *Transformando Sistemas Legados em Servidores MCP*. O ponto de partida foi o template da aula. A API legada e o CRUD do servidor MCP foram concluídos em aula. Depois da aula, prompts, resource e testes foram completados com spec driven development (SDD).

## O que tem aqui

| Pasta | Papel |
|---|---|
| `nodejs-fastify-mongodb-crud` | API REST de clientes em Node.js, Fastify e MongoDB. É o sistema legado. |
| `customers-mcp-template` | Servidor MCP em stdio que conversa com essa API. |

A tool `get_customer` consulta a API pelo `_id`. Nome e telefone são filtrados na camada de serviço, em cima da listagem.

| Capacidade | Nome | Descrição |
|---|---|---|
| Tool | `list_customers` | Lista os clientes |
| Tool | `create_customer` | Cria um cliente com nome e telefone |
| Tool | `get_customer` | Busca por `_id`, nome ou telefone |
| Tool | `update_customer` | Atualiza nome e/ou telefone pelo `_id` |
| Tool | `delete_customer` | Remove um cliente pelo `_id` |
| Resource | `customers://api-info` | Descreve a API REST, as tools e os campos do cliente |
| Prompt | `list_customers_prompt` | Pede ao agente para listar os clientes com `list_customers` |
| Prompt | `create_customer_prompt` | Pede ao agente para criar um cliente com `create_customer` |
| Prompt | `get_customer_prompt` | Pede ao agente para achar um cliente com `get_customer` |
| Prompt | `update_customer_prompt` | Pede ao agente para atualizar um cliente com `update_customer` |
| Prompt | `delete_customer_prompt` | Pede ao agente para remover um cliente com `delete_customer` |

O servidor MCP chama `http://localhost:9999/v1`. A API precisa estar no ar antes do servidor e dos testes do MCP.

## O que a aula entregou

- A API de clientes em Fastify e MongoDB.
- As tools `list_customers`, `create_customers`, `get_customer`, `update_customer` e `delete_customer`.
- Um prompt, `find_customer_prompt`, e o resource `customers://api-info` com uma frase sobre a API.
- Testes do caminho feliz de cada tool, com um cliente MCP.

## O que foi feito depois da aula

- A tool de criação passou a `create_customer`. A aula usava o plural `create_customers` para criar um cliente só. A lista continua `list_customers`.
- O prompt de busca passou a `get_customer_prompt`, no nome da tool. Entraram `list_customers_prompt`, `create_customer_prompt`, `update_customer_prompt` e `delete_customer_prompt`. Cada um só monta a mensagem, em inglês, e cita a própria tool.
- O resource continua um só. A description da aula foi mantida. O corpo agora cita a URL, as cinco tools e os campos `_id`, `name` e `phone`.
- Os testes das tools criam um cliente com nome e telefone únicos, buscam por `_id`, telefone e um pedaço do nome, e leem de novo depois de atualizar e de apagar.
- A busca por `_id` trata o 404 da API como cliente ausente. Sem isso, o teste do delete não recebia `customer` nulo.

Caminhos de erro (`isError`, id inválido, API fora do ar) ficaram de fora de propósito.

## Como isso foi feito com SDD

O incremento seguiu o fluxo ideia, spec e plano. A implementação não saiu do que esses arquivos fecharam.

| Etapa | Arquivo | Papel |
|---|---|---|
| Ideia | `ideas/customers-mcp/prompts-resources-e-testes.md` | Problema, decisões e o que ficava de fora |
| Spec | `specs/customers-mcp/prompts-resources-e-testes/about.md` | Objetivo, escopo, requisitos e critérios de aceite |
| Plano | `specs/customers-mcp/prompts-resources-e-testes/plan.md` | Tarefas, dependências e como verificar cada uma |

A spec foi escrita e revisada antes do código. O plano saiu dela. O código, os testes e esta seção do README seguem esses dois arquivos.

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

- listar clientes e achar, pelo `_id`, um cliente criado na suíte
- criar um cliente e buscá-lo por `_id`, telefone e um pedaço do nome
- atualizar um cliente e ler o nome e o telefone novos
- apagar um cliente e confirmar que a busca por `_id` não o encontra
- ler o resource `customers://api-info`
- buscar os prompts `list_customers_prompt`, `create_customer_prompt`, `get_customer_prompt`, `update_customer_prompt` e `delete_customer_prompt`

## Estrutura do servidor MCP

```text
customers-mcp-template/
  .vscode/mcp.json                         servidor no VS Code
  src/index.ts                             sobe o servidor no transporte stdio
  src/mcp/server.ts                        registra tools, prompts e resource
  src/mcp/tools/                           list, create, get, update e delete
  src/mcp/resources/apiInfo.ts             resource customers://api-info
  src/mcp/prompts/                         um prompt por tool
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
