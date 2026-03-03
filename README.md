# Desafio técnico - Cubos DevOps

O objetivo desse projeto é bem simples: subir uma página HTML básica como frontend pra o usuário interagir com um backend pela rota /api. O backend conversa com um Postgres que já vem inicializado com um script SQL.

O que eu fiz (resumo geral)

Tudo dentro de containers Docker
Nginx como porta de entrada única (proxy)
Frontend → Backend → Banco separados e protegidos
Duas formas de subir: Docker Compose (rápido) ou Terraform (IaC – foco do desafio)

Fluxo de acesso real (o que acontece quando abre no navegador)
http://localhost
→ Nginx (porta 80)
├─ / → entrega o HTML (frontend)
└─ /api → entrega o Node.js (backend)
└→ fala com Postgres
Estrutura principal (pastas)

frontend/     → HTML + CSS + JS + Dockerfile
backend/      → código Node + Dockerfile
sql/          → script.sql (cria tabelas)
nginx.conf    → regras do proxy
docker-compose.yaml → validacao local(rapido para simples execução)
infra/        → arquivos Terraform

Como rodar (duas opções – escolha uma)
Opção 1 – Mais rápida (Docker Compose)
Na raiz do projeto:
Bashdocker compose up -d --build
Aguarda 20–40 segundos → abre http://localhost
Parar:
Bashdocker compose down
Opção 2 – Usando Terraform (foco do desafio)
Bashcd infra
terraform init
terraform plan              # olha o que vai criar
terraform apply             # digita yes
No final aparece:
app_url = "http://localhost:80" (ou parecido)
Parar e apagar tudo:
Bashterraform destroy           # digita yes
Teste principal (o que prova que está tudo certo)

Abre http://localhost no navegador
Clica no botão “Verificar Backend e Banco”
Deve aparecer exatamente isso:textDatabase is up
Migration executada

Healthcheck (opcional para validar rápido)
http://localhost/health

Credenciais usadas (só pra local)

Usuário banco: admin
Senha: secure_p4$$w0rd
Nome do banco: desafio

Decisões importantes que fiz

Nginx é o único exposto (porta 80)
Backend e banco NUNCA ficam expostos diretamente
Rede interna separa tudo (desafio_internal)
Volume persistente pro banco (não perde dados ao reiniciar)
Restart always nos containers

O que pode melhorar (se quiser ir além)

Colocar senhas em Vault / secrets manager
Colocar Prometheus + Grafana
Fazer CI/CD pro terraform apply