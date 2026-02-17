# 🔧 Guia de Setup Rápido - AgendaAI

## ⚡ Setup em 5 Minutos

### Passo 1: Verificar Requirements

```bash
# Checar Node.js (precisa estar instalado)
node --version  # Deve ser v14+

# Checar npm
npm --version   # Deve estar instalado
```

### Passo 2: Setup do Backend

```bash
cd backend

# Instalar dependências
npm install

# Criar arquivo .env
# Adicionar:
DATABASE_URL="mysql://user:password@localhost:3306/agendaai"

# Criar banco de dados
npx prisma db push

# Iniciar servidor
npm start
# Deve mostrar: "Servidor rodando na porta 3000"
```

### Passo 3: Abrir Frontend

```bash
# No VS Code:
# 1. Ir para pasta front-end
# 2. Clicar com botão direito em index.html
# 3. "Open with Live Server"
#
# OU clicar em "Go Live" (canto inferior à direita)
```

### Passo 4: Testar

- Abrir http://localhost:5500 (ou a porta que mostrar)
- Vê página inicial com categorias? ✅
- Clica em "Login"? ✅
- Cria conta? ✅

---

## 📋 Checklist de Verificação

### Backend Funcionando?

```bash
# Abrir browser e ir para:
http://localhost:3000/api/services

# Deve retornar JSON com serviços (ou array vazio [])
```

### Frontend Carregando?

```bash
# F12 (abrir DevTools)
# Ir em Console
# Não deve ter erros em vermelho
```

### API Conectando?

```javascript
// Abrir Console (F12) e digitar:
fetchhttp://localhost:3000/api/services')
  .then(r => r.json())
  .then(d => console.log(d))

// Deve mostrar dados ou erro de conexão claro
```

---

## 🚨 Problemas Comuns

### "Cannot GET /api/services"

**Solução:** Backend não está rodando

```bash
# Na pasta backend:
npm start
```

### "CORS Error"

**Solução:** Backend precisa de CORS

```javascript
// Em backend/src/server.js, no início:
const cors = require("cors");
app.use(cors());
```

### "Database error"

**Solução:** Banco de dados não existe

```bash
# Na pasta backend:
npx prisma db push
```

### "Module not found"

**Solução:** Faltam dependências

```bash
# Na pasta backend ou frontend:
npm install
```

---

## 🎯 Extensões Recomendadas para VS Code

Instale estas extensões (gratuitamente):

1. **Live Server** - Para abrir HTML localmente
2. **REST Client** - Para testar APIs
3. **Thunder Client** - Alternativa ao Postman
4. **Prettier** - Formatar código automaticamente
5. **ES7+ React Snippets** - Auto-complete JavaScript

**Como instalar:**

1. Abrir Extensions (Ctrl+Shift+X)
2. Digitar nome
3. Clicar "Install"

---

## 📚 Estrutura do Banco de Dados

Após rodar `npx prisma db push`, terá estas tabelas:

```
users          → Usuários registrados
services       → Barbearias, estéticas, etc
bookings       → Agendamentos
categories     → Categorias (ex: "barbearia")
```

---

## 🧪 Testar com Dados Fake

Para testar sem API real, adicione isso em `api.js`:

```javascript
// Dados de teste
const MOCK_SERVICES = [
  {
    id: 1,
    name: "Studio Elegance",
    category: "estetica",
    image: "https://via.placeholder.com/300x200",
    rating: 4.8,
    price: 150,
  },
  // ... mais serviços
];

// Modificar searchServices para retornar mock
async function searchServices(search = "", category = "") {
  // return MOCK_SERVICES;
  // Descomente para uso local sem API
}
```

---

## 🔑 Variáveis de Ambiente Necessárias

### Backend - `.env`

```
DATABASE_URL="mysql://user:password@localhost/agendaai"
PORT=3000
NODE_ENV=development
JWT_SECRET="sua-chave-super-secreta-aqui"
MAILER_EMAIL="seu@email.com"
MAILER_PASSWORD="sua-senha"
TWILIO_ACCOUNT_SID="..."
TWILIO_AUTH_TOKEN="..."
```

---

## 📱 Testar em Mobile

### Acessar de outro device na rede

```bash
# No terminal, na pasta frontend:
# Mostrar IP local:
ipconfig  # Windows
ifconfig  # Mac/Linux

# Seu IP local é algo como: 192.168.1.100
# No celular/outro PC, abrir:
http://192.168.1.100:5500
```

---

## 📊 Monitorar o Servidor

### Ver requisições em tempo real

```bash
# Terminal do backend com console.log:
node src/server.js

# Ou com DEBUG info:
DEBUG=* npm start
```

### Network Inspector (F12)

1. F12 → Network tab
2. Recarregar página
3. Ver todas as requisições
4. Clicar em requisição para ver detalhes

---

## ✅ Você Está Pronto Para:

- [x] Entender a estrutura do projeto
- [x] Rodar frontend e backend
- [x] Ver dados carregando
- [x] Começar a aprender JavaScript
- [x] Integrar com APIs reais

---

**Próximo passo:** Ler o `README.md` para entender conceitos JavaScript!
