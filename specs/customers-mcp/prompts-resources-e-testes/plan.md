# Plano: Prompts, resource e testes do customers MCP

**Spec:** `specs/customers-mcp/prompts-resources-e-testes/about.md`
**Data:** 2026-12-09
**Status:** Pronto para implementação

O modo de planejamento do editor não foi aberto. Este `plan.md` é o plano gerado a partir da spec, no mesmo fluxo das outras specs.

---

## Resumo

| Métrica | Valor |
|---------|-------|
| Tarefas | 8 |
| Estimativa total | ~2–3h |
| Stack | Node.js 24 · TypeScript nativo · MCP SDK |
| RFs cobertos | RF01–RF16 |
| RNs cobertos | RN01–RN05 |

**Fora deste plano:** caminhos de erro, resource novo, API legada, `CustomerService.findCustomer`, commit e push.

---

## Mapa de dependências

```text
T01 (create_customer) ─┐
T02 (get_customer_prompt) ┼─→ T04 (server.ts) ─→ T06 (testes de prompt)
T03 (quatro prompts) ──┘              │
                                      ├─→ T08 (testes de tools)
T05 (corpo do resource) ─→ T07 (teste do resource)
T01 + T02 + T03 ─→ T09 (READMEs)
T06 + T07 + T08 + T09 ─→ verificação final
```

T01, T02, T03 e T05 podem ser feitas em paralelo. T04 espera T01–T03.

---

## T01: Tool de criação no singular

**RF coberto:** RF01, RF12 (nome usado depois em T08)
**Dependências:** nenhuma
**Estimativa:** 15min

### O que fazer

Em `createCustomer.ts`, trocar o nome da tool de `create_customers` para `create_customer` e o export de `registerCreateCustomersTool` para `registerCreateCustomerTool`. O arquivo permanece `createCustomer.ts`.

### Arquivos afetados

- `customers-mcp-template/src/mcp/tools/createCustomer.ts` — modificar

### Critério de aceite

- [ ] A string registrada é `create_customer`
- [ ] A função exportada é `registerCreateCustomerTool`
- [ ] Input continua `name` e `phone`

---

## T02: Prompt de busca no nome da tool

**RF coberto:** RF02, RF07
**Dependências:** nenhuma
**Estimativa:** 20min

### O que fazer

Criar `src/mcp/prompts/getCustomer.ts` a partir de `findCustomer.ts`. O nome passa a `get_customer_prompt` e a função a `registerGetCustomerPrompt`. A mensagem, em inglês, cita `get_customer` e inclui `JSON.stringify` da query. `argsSchema` continua `CustomerQuerySchema.shape`. Apagar `findCustomer.ts`.

A citação a `list_customers` sai dessa mensagem. A listagem ganha o próprio prompt em T03.

### Arquivos afetados

- `customers-mcp-template/src/mcp/prompts/getCustomer.ts` — criar
- `customers-mcp-template/src/mcp/prompts/findCustomer.ts` — remover

### Critério de aceite

- [ ] Não resta `find_customer_prompt` nem `registerFindCustomerPrompt`
- [ ] A mensagem cita `get_customer` e o JSON dos argumentos

---

## T03: Prompts de list, create, update e delete

**RF coberto:** RF03, RF04, RF05, RF06
**Dependências:** nenhuma
**Estimativa:** 30min

### O que fazer

Um arquivo por prompt, no mesmo formato de `registerPrompt` (description, `argsSchema` quando houver, mensagem `role: 'user'` em inglês).

| Arquivo | Nome | Argumentos | Mensagem |
|---|---|---|---|
| `listCustomers.ts` | `list_customers_prompt` | nenhum (`argsSchema` omitido) | Cita `list_customers`. Sem linha de argumentos |
| `createCustomer.ts` | `create_customer_prompt` | `name`, `phone` (strings, como a tool) | Cita `create_customer` e inclui o JSON |
| `updateCustomer.ts` | `update_customer_prompt` | `CustomerUpdateSchema.shape` | Cita `update_customer` e inclui o JSON |
| `deleteCustomer.ts` | `delete_customer_prompt` | `_id` string | Cita `delete_customer` e inclui o JSON |

Funções: `registerListCustomersPrompt`, `registerCreateCustomerPrompt`, `registerUpdateCustomerPrompt`, `registerDeleteCustomerPrompt`.

### Arquivos afetados

- `customers-mcp-template/src/mcp/prompts/listCustomers.ts` — criar
- `customers-mcp-template/src/mcp/prompts/createCustomer.ts` — criar
- `customers-mcp-template/src/mcp/prompts/updateCustomer.ts` — criar
- `customers-mcp-template/src/mcp/prompts/deleteCustomer.ts` — criar

### Critério de aceite

- [ ] Cada prompt cita só a própria tool
- [ ] Create, update e delete incluem os argumentos em JSON
- [ ] List não exige argumentos

---

## T04: Registro no servidor

**RF coberto:** RF08
**Dependências:** T01, T02, T03
**Estimativa:** 15min

### O que fazer

Em `server.ts`, apontar os imports para os nomes novos e registrar os cinco prompts. A ordem de registro pode seguir a das tools: list, create, get, update, delete. O resource continua por último.

### Arquivos afetados

- `customers-mcp-template/src/mcp/server.ts` — modificar

### Critério de aceite

- [ ] Não resta import de `findCustomer.ts` nem de `registerCreateCustomersTool`
- [ ] Os cinco prompts são registrados

---

## T05: Corpo do resource

**RF coberto:** RF09, RF10
**Dependências:** nenhuma
**Estimativa:** 15min

### O que fazer

Em `apiInfo.ts`, manter a description `describer the customers rest API that this MCP server wraps`. Trocar o texto do corpo para incluir a URL (`baseUrl`), as cinco tools (`list_customers`, `create_customer`, `get_customer`, `update_customer`, `delete_customer`) e os campos `_id`, `name` e `phone`. URI, mime type e nome do resource permanecem.

### Arquivos afetados

- `customers-mcp-template/src/mcp/resources/apiInfo.ts` — modificar

### Critério de aceite

- [ ] A description é a string atual, caractere a caractere
- [ ] O corpo contém a URL, as cinco tools e os três campos

---

## T06: Testes de prompt

**RF coberto:** RF02–RF07
**RN coberto:** RN01, RN03
**Dependências:** T04
**Estimativa:** 30min

### O que fazer

Renomear o teste de `findCustomer.test.ts` para `getCustomer.test.ts`: `getPrompt` de `get_customer_prompt` com `{ name: 'John' }`, mensagem contém `get_customer` e `John`. Apagar o arquivo antigo.

Criar um teste por prompt novo, copiando o ciclo `createTestClient` / `getPrompt` / `close`:

- `listCustomers.test.ts` — sem `arguments`; a mensagem contém `list_customers`
- `createCustomer.test.ts` — `name` e `phone` de exemplo aparecem na mensagem, que cita `create_customer`
- `updateCustomer.test.ts` — `_id`, `name` e `phone` aparecem; cita `update_customer`
- `deleteCustomer.test.ts` — `_id` aparece; cita `delete_customer`

### Arquivos afetados

- `customers-mcp-template/tests/prompts/getCustomer.test.ts` — criar
- `customers-mcp-template/tests/prompts/findCustomer.test.ts` — remover
- `customers-mcp-template/tests/prompts/listCustomers.test.ts` — criar
- `customers-mcp-template/tests/prompts/createCustomer.test.ts` — criar
- `customers-mcp-template/tests/prompts/updateCustomer.test.ts` — criar
- `customers-mcp-template/tests/prompts/deleteCustomer.test.ts` — criar

### Critério de aceite

- [ ] Os cinco testes de prompt passam sem a API legada
- [ ] Nenhum teste menciona `find_customer_prompt`

### Verificação

```powershell
cd customers-mcp-template
npm test
```

Os testes de tools dessa suíte ainda exigem a API. Para isolar os prompts antes de T08, rodar só `node --test tests/prompts/**/*.test.ts`.

---

## T07: Teste do resource

**RF coberto:** RF09, RF10
**Dependências:** T05
**Estimativa:** 15min

### O que fazer

Em `apiInfo.test.ts`, manter a asserção da description. Acrescentar `readResource` de `customers://api-info` e conferir, no texto, `http://localhost:9999/v1`, as cinco tools e `_id`, `name` e `phone`.

### Arquivos afetados

- `customers-mcp-template/tests/resources/apiInfo.test.ts` — modificar

### Critério de aceite

- [ ] O teste de listagem da description continua passando
- [ ] O teste de leitura falha se o corpo voltar a ser só a frase antiga

---

## T08: Testes das tools

**RF coberto:** RF12–RF16
**RN coberto:** RN04, RN05
**Dependências:** T01, T04
**Estimativa:** 40min

### O que fazer

Em `customers.test.ts`, trocar `create_customers` por `create_customer`. Reforçar os casos, sempre com nome e telefone únicos (não usar o prefixo `Tes`):

1. Criar e guardar `structuredContent.id`. Conferir que `id` e `message` existem.
2. `get_customer` só com esse `_id`: nome e telefone batem.
3. `get_customer` só com o telefone: o `_id` é o mesmo.
4. `get_customer` com um pedaço do nome único: o `_id` é o mesmo.
5. `update_customer` muda nome e telefone; `get_customer` por `_id` devolve os valores novos.
6. `delete_customer` devolve a mensagem `User ${id} deleted!`; `get_customer` por `_id` devolve `customer` nulo.
7. `list_customers` contém o `_id` de um cliente criado nesse caso, antes de apagá-lo.

Cada caso cria o próprio cliente, como a suíte já faz em update e delete.

### Arquivos afetados

- `customers-mcp-template/tests/tools/customers.test.ts` — modificar

### Critério de aceite

- [ ] Os sete comportamentos acima passam com a API em `http://localhost:9999/v1`
- [ ] Nenhum caso busca pelo prefixo `Tes`

### Verificação

A API legada precisa estar no ar (`npm run docker:infra:up` na pasta `nodejs-fastify-mongodb-crud`). Depois:

```powershell
cd customers-mcp-template
npm test
```

---

## T09: READMEs

**RF coberto:** RF11
**Dependências:** T01, T02, T03
**Estimativa:** 15min

### O que fazer

Na raiz e em `customers-mcp-template/README.md`, trocar `create_customers` por `create_customer` e `find_customer_prompt` por `get_customer_prompt`. Incluir os quatro prompts novos na tabela. Na raiz, a árvore de `src/mcp/prompts/` lista os cinco arquivos e a lista de testes cita os cinco prompts.

### Arquivos afetados

- `README.md` — modificar
- `customers-mcp-template/README.md` — modificar

### Critério de aceite

- [ ] Os dois READMEs não citam `create_customers` nem `find_customer_prompt`
- [ ] Os cinco prompts aparecem

---

## Verificação final

```powershell
cd customers-mcp-template
node --test tests/prompts/**/*.test.ts tests/resources/**/*.test.ts
npm test
```

A segunda comando exige a API legada. Os dois devem terminar com falha zero.

### Notas

- Não corrigir o typo `describer` na description.
- Não renomear `CustomerService.findCustomer`.
- Não commitar nem dar push nesta entrega.
