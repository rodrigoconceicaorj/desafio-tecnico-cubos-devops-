## Recomendações de melhoria (simples e direto)

### O que foi melhorado
- **Secrets (pragmático pra teste)**: mantive **default hardcoded** para rodar rápido, mas deixei suporte a override por `${DB_PASS}` via `.env`/env quando necessário.
- **Healthcheck**: adicionei endpoint `/health` no backend (já existente no projeto) e healthchecks no Docker Compose para **db** e **backend**.
- **Observabilidade mínima**: logs em JSON com `request_id` e tempo de resposta (suporta troubleshooting e correlação).
- **Proxy mais resiliente**: timeouts no Nginx para evitar request “pendurada” quando backend degrada.

### Arquivos adicionados
- **`.env.example`**: exemplo de variáveis esperadas (sem segredo).
- **`backend/.dockerignore`**: build mais limpo e rápido (não envia `node_modules` pro contexto).

### Como rodar e testar
- Subir:
  - `docker compose up -d --build`
- Testar:
  - `curl -i http://localhost/health`
  - `curl -i http://localhost/api`

### Decisões (trade-off)
- **Healthcheck com DB**: quando o banco está fora, retorno `503` (serviço degradado) para falhar rápido e facilitar automação/troubleshooting.