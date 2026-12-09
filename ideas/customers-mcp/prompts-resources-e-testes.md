# Ideia: Prompts, resource e testes do customers MCP

**Projeto:** your-legacy-api-as-mcp (`customers-mcp-template`)
**Data:** 09/12/2026
**Status:** Aprovada para spec

## Problema

O servidor MCP concluído em aula tem cinco tools e só um prompt (`find_customer_prompt`) e um resource (`customers://api-info`). O resource descreve a API numa frase. Os testes das tools cobrem o caminho feliz, com asserções frouxas: a listagem só checa se o retorno é um array, a criação não confere `id` nem `message`, a busca usa o prefixo `Tes` (que encontra clientes antigos no Mongo) e update/delete não relêem o cliente.

O nome `create_customers` cria um único cliente. As outras tools de um cliente estão no singular.

## Como poderíamos

**Como poderíamos completar prompts e o resource no padrão que a aula já usa, alinhar o nome da criação ao singular e deixar os testes das tools comprovando o que a API devolveu?**

## Decisões alinhadas

| Tópico | Decisão |
|--------|---------|
| Prompts | Um por tool, em inglês, no formato de `find_customer_prompt` |
| Nome da criação | `create_customer` (singular). `list_customers` permanece no plural |
| Prompt de busca | `get_customer_prompt`, no nome da tool `get_customer` |
| Resources | Só `customers://api-info`. Sem resource por tool |
| Texto do resource | A description atual permanece. O corpo passa a citar a URL, as cinco tools e os campos `_id`, `name` e `phone` |
| Testes de tools | Busca por `_id`, por telefone e por um pedaço de um nome único; update e delete relêem o cliente; a listagem acha o criado pelo `_id` |
| Fora | Caminhos de erro (`isError`, id inválido, API fora). Método `findCustomer` da camada de serviço |

## Variação escolhida

Um arquivo de prompt por tool, um teste por prompt, o resource único enriquecido no corpo, e o reforço dos testes no arquivo que já existe. A API legada em `http://localhost:9999/v1` continua sendo a dependência dos testes de tools.
