# @favaro/ew-customers-mcp

Servidor MCP deste repositório de estudos. A visão do módulo, da API legada e de como subir os dois projetos está no [README da raiz](../README.md).

Servidor local, em stdio, que expõe o CRUD de clientes da API em `http://localhost:9999/v1`.

| Capacidade | Nome |
|---|---|
| Tool | `list_customers` |
| Tool | `create_customers` |
| Tool | `get_customer` |
| Tool | `update_customer` |
| Tool | `delete_customer` |
| Resource | `customers://api-info` |
| Prompt | `find_customer_prompt` |

A API legada precisa estar no ar antes de `npm start`, `npm test` ou `npm run mcp:inspect`.

```bash
npm install
npm test
```

No VS Code, a pasta deste pacote já traz `.vscode/mcp.json` com o servidor `customers-mcp`.
