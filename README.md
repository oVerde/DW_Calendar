# DW_Calendar - Guia de Implementação Fullstack

## Estrutura do Projeto

```
my-calendar-project/
│
├── package.json          # Metadados e dependências do projeto
├── main.js               # Inicialização do Electron
│
├── server/               # BACKEND (Node.js + MongoDB)
│   ├── server.js         # Servidor Express, rotas API
│   └── db.js             # Conexão com MongoDB
│
└── public/               # FRONTEND (HTML/CSS/JS)
    ├── index.html        # Estrutura da página
    ├── style.css         # Estilos
    └── script.js         # Lógica do frontend
```

## Pré-requisitos
- Node.js instalado
- MongoDB rodando localmente ou em nuvem
- (Opcional) Electron para app desktop: `npm install electron`

## Instalação
1. Clone o repositório e acesse a pasta do projeto.
2. Instale as dependências:
   ```
   npm install
   ```
3. Inicie o MongoDB (local ou Atlas).
4. Inicie o backend:
   ```
   node server/server.js
   ```
5. (Opcional) Inicie o Electron:
   ```
   npx electron .
   ```
6. Acesse o frontend em `http://localhost:3000` (ou porta configurada).

## Fluxo de Dados
1. O frontend faz requisições para `/api/events` (GET, POST, DELETE).
2. O backend (server.js) processa as requisições e interage com o MongoDB (db.js).
3. O MongoDB armazena e retorna os eventos em formato JSON.
4. O frontend renderiza os eventos recebidos.

## Exemplo de Estrutura de Evento (MongoDB)
```json
{
  "_id": "ObjectId",
  "titulo": "Reunião",
  "desc": "Descrição do evento",
  "color": "#222",
  "dia": 19,
  "mes": 12,
  "ano": 2025,
  "hora": "09:00 10:00"
}
```

## Endpoints da API
- `GET /api/events` — Lista todos os eventos
- `POST /api/events` — Adiciona um novo evento
- `DELETE /api/events/:id` — Remove um evento

## Dicas de Integração
- Use as funções `fetchEventosSemana`, `adicionarEventoBackend`, `deletarEventoBackend` no script.js para comunicação com o backend.
- Adapte o mapeamento dos dados recebidos para o formato usado no frontend.
- Mantenha a UI sincronizada após operações de CRUD.

## Observações
- O projeto é 100% JavaScript (Node.js no backend, Vanilla JS no frontend).
- Não é necessário compilar: basta rodar Node.js e MongoDB.
- Para produção, configure variáveis de ambiente para a string de conexão do MongoDB.

---

Dúvidas? Consulte os comentários no código ou abra uma issue.
