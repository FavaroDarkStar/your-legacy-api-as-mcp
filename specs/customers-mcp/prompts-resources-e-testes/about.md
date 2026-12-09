# Spec: Prompts, resource e testes do customers MCP

**Projeto:** your-legacy-api-as-mcp (`customers-mcp-template`)
**Stack relevante:** Node.js v24.14.0 · TypeScript nativo · `@modelcontextprotocol/sdk` · Zod · API legada Fastify/MongoDB em `http://localhost:9999/v1`
**Data:** 2026-12-09
**Status:** Pronta para plano

**Ideia de origem:** `ideas/customers-mcp/prompts-resources-e-testes.md`

---

## Objetivo

Completar o servidor MCP de clientes com um prompt por tool, enriquecer o único resource de contexto e fazer os testes das tools comprovarem o efeito de cada operação na API. Os nomes de tool e prompt de um único cliente ficam no singular, que é o padrão que mais se repete no projeto. `list_customers` permanece no plural.

---

## Contexto

### O que existe

| Capacidade | Nome hoje | Arquivo |
|---|---|---|
| Tool | `list_customers` | `src/mcp/tools/listCustomers.ts` |
| Tool | `create_customers` | `src/mcp/tools/createCustomer.ts` |
| Tool | `get_customer` | `src/mcp/tools/getCustomer.ts` |
| Tool | `update_customer` | `src/mcp/tools/updateCustomer.ts` |
| Tool | `delete_customer` | `src/mcp/tools/deleteCustomer.ts` |
| Prompt | `find_customer_prompt` | `src/mcp/prompts/findCustomer.ts` |
| Resource | `customers://api-info` | `src/mcp/resources/apiInfo.ts` |

O prompt atual não chama a API. Monta uma mensagem em inglês que cita `get_customer` ou `list_customers` e inclui `JSON.stringify` dos argumentos. O teste só confere esse texto.

O resource devolve uma frase: a API REST encapsulada e a URL base. A description registrada é exatamente `describer the customers rest API that this MCP server wraps`. O teste lista os resources e compara essa description. Não lê o corpo.

Os testes das tools usam a API real, via `createTestClient()`, no arquivo `tests/tools/customers.test.ts`.

### Problema

- Quatro tools não têm prompt.
- O corpo do resource não descreve as operações nem os campos do cliente.
- `create_customers` está no plural e cria um cliente só. `get_customer`, `update_customer` e `delete_customer` estão no singular.
- `find_customer_prompt` não usa o nome da tool `get_customer`.
- A listagem só verifica se o retorno é um array.
- A criação não confere `id` nem `message`.
- A busca do teste usa o prefixo `Tes`, que também encontra `Teste MCP Create` e `Teste MCP Updated` deixados no Mongo.
- Atualizar e apagar não buscam o cliente de novo.

### Artefatos reutilizáveis

| Artefato | Uso |
|---|---|
| `findCustomer.ts` | Formato de `registerPrompt`, `argsSchema` e mensagem |
| `findCustomer.test.ts` | Formato do teste de prompt (`getPrompt`, tool citada, argumento presente) |
| `apiInfo.ts` e `apiInfo.test.ts` | Único resource e o teste de listagem |
| `CustomerQuerySchema`, `CustomerUpdateSchema` | Argumentos de get e update |
| `CustomerSchema` (`name`, `phone`) | Argumentos de create. `_id` continua opcional nesse schema e não entra no prompt de criação |
| `tests/tools/customers.test.ts` | Suíte a reforçar, sem arquivo novo |
| `CustomerService.findCustomer` | Permanece. A tool `get_customer` já delega a ele |

---

## Escopo

### Dentro do escopo

**Nomenclatura**

- Tool e função de registro da criação no singular: `create_customer` e `registerCreateCustomerTool`.
- Prompt de busca renomeado para `get_customer_prompt`, arquivo `src/mcp/prompts/getCustomer.ts`, função `registerGetCustomerPrompt`, teste `tests/prompts/getCustomer.test.ts`.
- Chamadas de teste e os dois READMEs (raiz e `customers-mcp-template`) passam a usar os nomes novos.
- `list_customers` e `registerListCustomersTool` permanecem.

**Prompts novos**, um arquivo em `src/mcp/prompts/`, registrados em `src/mcp/server.ts`, textos em inglês:

| Prompt | Argumentos | A mensagem cita |
|---|---|---|
| `list_customers_prompt` | nenhum | `list_customers` |
| `create_customer_prompt` | `name`, `phone` | `create_customer` |
| `get_customer_prompt` | `_id`, `name`, `phone` opcionais (`CustomerQuerySchema`) | `get_customer` |
| `update_customer_prompt` | `_id`, `name`, `phone` (`CustomerUpdateSchema`) | `update_customer` |
| `delete_customer_prompt` | `_id` | `delete_customer` |

Quando há argumentos, a mensagem inclui o JSON desses argumentos, como o prompt atual. `list_customers_prompt` só cita a tool.

**Resource**

- Continua existindo só `customers://api-info`.
- A description permanece a string atual.
- O corpo passa a incluir a URL base, os nomes das cinco tools e os campos `_id`, `name` e `phone`.

**Testes**

- Um arquivo de teste por prompt, no estilo do teste atual. Não dependem da API legada.
- O teste do resource continua conferindo o URI e a description, e passa a ler o corpo.
- Em `tests/tools/customers.test.ts`, com a API no ar: criar e guardar o `id`; buscar por `_id`, por telefone e por um pedaço de um nome único; atualizar e buscar de novo o nome e o telefone novos; apagar e buscar de novo esperando `customer` nulo; na listagem, achar o cliente criado pelo `_id`.

### Fora do escopo

- Caminhos de erro (`isError`, id inválido, API fora do ar).
- Resource novo, inclusive um resource por tool.
- Alterar a API legada (`nodejs-fastify-mongodb-crud`).
- Renomear `CustomerService.findCustomer`.
- Corrigir a description `describer the customers rest API...`.
- Commit ou push.

---

## Requisitos Funcionais (RFs)

| ID | Requisito | Prioridade |
|----|-----------|------------|
| RF01 | A tool de criação se chama `create_customer` e a função exportada é `registerCreateCustomerTool` | Must |
| RF02 | O prompt de busca se chama `get_customer_prompt` e cita a tool `get_customer` | Must |
| RF03 | Existe `list_customers_prompt`, sem argumentos, cuja mensagem cita `list_customers` | Must |
| RF04 | Existe `create_customer_prompt`, com `name` e `phone`, cuja mensagem cita `create_customer` e inclui os argumentos em JSON | Must |
| RF05 | Existe `update_customer_prompt`, com `_id`, `name` e `phone` obrigatórios, cuja mensagem cita `update_customer` e inclui os argumentos em JSON | Must |
| RF06 | Existe `delete_customer_prompt`, com `_id`, cuja mensagem cita `delete_customer` e inclui o argumento em JSON | Must |
| RF07 | `get_customer_prompt` aceita qualquer combinação opcional de `_id`, `name` e `phone` e inclui o JSON na mensagem | Must |
| RF08 | Os cinco prompts estão registrados em `src/mcp/server.ts` | Must |
| RF09 | `customers://api-info` mantém a description atual | Must |
| RF10 | O corpo de `customers://api-info` inclui a URL base, `list_customers`, `create_customer`, `get_customer`, `update_customer`, `delete_customer`, `_id`, `name` e `phone` | Must |
| RF11 | Os READMEs da raiz e de `customers-mcp-template` listam `create_customer` e `get_customer_prompt`, e os quatro prompts novos | Must |
| RF12 | O teste de criação confere `id` e `message` no `structuredContent` | Must |
| RF13 | O teste busca o cliente criado por `_id`, por telefone e por um pedaço de um nome que não colida com clientes já gravados | Must |
| RF14 | O teste de update busca o cliente de novo e confere o nome e o telefone novos | Must |
| RF15 | O teste de delete busca o cliente de novo e obtém `customer` nulo | Must |
| RF16 | O teste de listagem encontra, pelo `_id`, o cliente criado naquele caso | Must |

---

## Requisitos Não-Funcionais (RNs)

| ID | Requisito | Métrica |
|----|-----------|---------|
| RN01 | Prompt não chama a API. Só devolve mensagem | Testes de prompt passam com a API parada |
| RN02 | Textos de prompt e do corpo do resource em inglês | Revisão dos arquivos novos e de `apiInfo.ts` |
| RN03 | Um arquivo de prompt e um arquivo de teste por prompt, no padrão de `findCustomer.ts` / `findCustomer.test.ts` | Árvore `src/mcp/prompts` e `tests/prompts` |
| RN04 | Testes de tools continuam integração contra `http://localhost:9999/v1` | `createTestClient()` e `callTool` |
| RN05 | Nome único por caso de busca parcial | O prefixo usado no teste não é `Tes` |

---

## Critérios de Aceite

### Nomes

- [ ] **Dado** o servidor no ar, **quando** o cliente lista as tools, **então** existe `create_customer` e não existe `create_customers`.
- [ ] **Dado** o servidor no ar, **quando** o cliente lista os prompts, **então** existe `get_customer_prompt` e não existe `find_customer_prompt`.
- [ ] **Dado** os READMEs da raiz e do pacote, **quando** se lê a tabela de capacidades, **então** os nomes batem com as tools e os prompts registrados.

### Prompts

- [ ] **Dado** `list_customers_prompt` sem argumentos, **quando** `getPrompt` é chamado, **então** a mensagem cita `list_customers`.
- [ ] **Dado** `create_customer_prompt` com nome e telefone, **quando** `getPrompt` é chamado, **então** a mensagem cita `create_customer` e contém os dois valores.
- [ ] **Dado** `get_customer_prompt` com `name`, **quando** `getPrompt` é chamado, **então** a mensagem cita `get_customer` e contém esse nome.
- [ ] **Dado** `update_customer_prompt` com `_id`, nome e telefone, **quando** `getPrompt` é chamado, **então** a mensagem cita `update_customer` e contém os três valores.
- [ ] **Dado** `delete_customer_prompt` com `_id`, **quando** `getPrompt` é chamado, **então** a mensagem cita `delete_customer` e contém esse `_id`.

### Resource

- [ ] **Dado** `listResources`, **quando** se procura `customers://api-info`, **então** a description é `describer the customers rest API that this MCP server wraps`.
- [ ] **Dado** `readResource` nesse URI, **quando** se lê o texto, **então** ele contém `http://localhost:9999/v1`, as cinco tools e `_id`, `name` e `phone`.

### Tools

- [ ] **Dado** um cliente criado na suíte, **quando** `create_customer` responde, **então** `structuredContent.id` e `structuredContent.message` existem.
- [ ] **Dado** esse `id`, **quando** `get_customer` recebe só o `_id`, **então** o cliente retornado tem esse `_id`, o nome e o telefone criados.
- [ ] **Dado** o telefone único desse cliente, **quando** `get_customer` recebe só o telefone, **então** o cliente retornado é o mesmo.
- [ ] **Dado** um nome único, **quando** `get_customer` recebe um pedaço desse nome, **então** o cliente retornado é o recém-criado.
- [ ] **Dado** um update de nome e telefone, **quando** `get_customer` busca o `_id` de novo, **então** nome e telefone são os novos.
- [ ] **Dado** um delete confirmado, **quando** `get_customer` busca o `_id` de novo, **então** `customer` é nulo.
- [ ] **Dado** um cliente criado, **quando** `list_customers` responde, **então** a lista contém esse `_id`.

---

## Arquitetura / Decisões Técnicas

### Componentes afetados

| Arquivo | Mudança |
|---|---|
| `customers-mcp-template/src/mcp/tools/createCustomer.ts` | Nome da tool e da função de registro |
| `customers-mcp-template/src/mcp/server.ts` | Imports e registros |
| `customers-mcp-template/src/mcp/prompts/findCustomer.ts` | Removido após a troca de nome |
| `customers-mcp-template/src/mcp/prompts/getCustomer.ts` | Novo, conteúdo do prompt de busca |
| `customers-mcp-template/src/mcp/prompts/listCustomers.ts` | Novo |
| `customers-mcp-template/src/mcp/prompts/createCustomer.ts` | Novo |
| `customers-mcp-template/src/mcp/prompts/updateCustomer.ts` | Novo |
| `customers-mcp-template/src/mcp/prompts/deleteCustomer.ts` | Novo |
| `customers-mcp-template/src/mcp/resources/apiInfo.ts` | Corpo do resource |
| `customers-mcp-template/tests/prompts/findCustomer.test.ts` | Removido após a troca de nome |
| `customers-mcp-template/tests/prompts/getCustomer.test.ts` | Teste do prompt renomeado |
| `customers-mcp-template/tests/prompts/listCustomers.test.ts` | Novo |
| `customers-mcp-template/tests/prompts/createCustomer.test.ts` | Novo |
| `customers-mcp-template/tests/prompts/updateCustomer.test.ts` | Novo |
| `customers-mcp-template/tests/prompts/deleteCustomer.test.ts` | Novo |
| `customers-mcp-template/tests/resources/apiInfo.test.ts` | Leitura do corpo |
| `customers-mcp-template/tests/tools/customers.test.ts` | Nomes e asserções |
| `README.md` | Tabela, estrutura e lista de testes |
| `customers-mcp-template/README.md` | Tabela |

### Forma da mensagem

A mensagem segue o prompt atual: inglês, cita a tool pelo nome e, se houver argumentos, acrescenta o JSON. Exemplo de criação:

```text
Please create a customer using the create_customer tool.
Arguments: {"name":"...","phone":"..."}
```

`list_customers_prompt` não tem linha de argumentos.

### Nomenclatura

| Camada | Nome |
|---|---|
| Tool de criação | `create_customer` |
| Função de registro | `registerCreateCustomerTool` |
| Prompt de busca | `get_customer_prompt` / `registerGetCustomerPrompt` |
| Lista | `list_customers` / `list_customers_prompt` |
| Serviço | `findCustomer` permanece |

### Dependências

- Nenhuma dependência nova de pacote.
- Testes de prompt e de resource não exigem a API.
- Testes de tools exigem a API legada em `http://localhost:9999/v1` e o MongoDB.

---

## Boundaries

| Sempre fazer | Perguntar antes | Nunca fazer |
|---|---|---|
| Um arquivo por prompt e por teste de prompt | Mudar a description do resource | Criar resource por tool |
| Mensagens em inglês | Renomear `findCustomer` no serviço | Alterar a API legada |
| Testes de tools contra a API real | Tratar caminhos de erro nesta entrega | Usar o prefixo `Tes` na busca por nome |
| Manter `list_customers` no plural | | Commit ou push sem pedido |

---

## Suposições & Riscos

| Suposição | Risco se falsa |
|---|---|
| A API legada está no ar na hora dos testes de tools | A suíte de tools falha por conexão, não por regressão do MCP |
| `get_customer` com query sem match devolve `customer: null` | O teste de delete precisa de outro sinal de ausência |
| `CustomerUpdateSchema` exige `_id`, `name` e `phone` | O prompt de update não pode tornar nome ou telefone opcionais sem mudar o schema |
| O Mongo da aula já contém clientes `Teste MCP*` | Nome único é obrigatório para a busca parcial ser estável |

---

## Decisões confirmadas (2026-12-09)

| # | Decisão |
|---|---------|
| 1 | Singular para operação de um cliente. Lista no plural |
| 2 | `find_customer_prompt` vira `get_customer_prompt` |
| 3 | Textos novos em inglês |
| 4 | Um resource só, com o corpo enriquecido e a description intacta |
| 5 | Testes de tools cobrem `_id`, telefone e nome parcial único, e relêem depois de update e delete |
| 6 | Caminhos de erro ficam fora |

---

## Referências

- Ideia: `ideas/customers-mcp/prompts-resources-e-testes.md`
- Prompt atual: `customers-mcp-template/src/mcp/prompts/findCustomer.ts`
- Resource atual: `customers-mcp-template/src/mcp/resources/apiInfo.ts`
- Suíte de tools: `customers-mcp-template/tests/tools/customers.test.ts`
- Schemas: `customers-mcp-template/src/domain/customer.ts`

---

## Próximo passo

- [x] Spec escrita a partir da ideia refinada
- [x] Plano de implementação em `plan.md`, gerado a partir desta spec. O modo de planejamento do editor não foi aberto
