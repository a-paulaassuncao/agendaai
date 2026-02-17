# 🎯 AgendaAI - Sistema de Agendamentos Web

Bem-vindo ao seu sistema web completo de agendamentos para serviços de beleza e bem-estar!

## 📋 Conteúdo Deste Guia

1. **Estrutura do Projeto**
2. **Explicação dos Conceitos JavaScript**
3. **Como Funciona o Frontend**
4. **Como Integrar com o Backend**
5. **Guia de Desenvolvimento**

---

## 🏗️ Estrutura do Projeto

```
frontend/
├── index.html           # Página inicial com categorias
├── login.html           # Página de login
├── register.html        # Página de registro
├── search.html          # Busca de serviços
├── booking.html         # Agendamento
├── profile.html         # Perfil do usuário
├── styles/
│   ├── variables.css    # Variáveis de cor, espaçamento, etc
│   ├── reset.css        # Reset de estilos do navegador
│   ├── components.css   # Componentes reutilizáveis
│   ├── home.css         # Estilos página home
│   ├── auth.css         # Estilos login/registro
│   ├── booking.css      # Estilos agendamento
│   └── profile.css      # Estilos perfil
└── js/
    ├── api.js           # Funções de comunicação com servidor
    ├── auth.js          # Gerenciamento de autenticação
    ├── search.js        # Lógica de busca
    ├── booking.js       # Lógica de agendamento
    ├── profile.js       # Lógica do perfil
    └── home.js          # Lógica da home
```

---

## 📚 Conceitos JavaScript Explicados

### O que é Fetch?

**Fetch** é uma forma moderna de fazer requisições HTTP em JavaScript. Permite enviar e receber dados do servidor.

#### Sintaxe Básica:

```javascript
// GET - Pegar dados
fetch("http://api.exemplo.com/dados")
  .then((response) => response.json())
  .then((data) => console.log(data))
  .catch((error) => console.error(error));

// POST - Enviar dados
fetch("http://api.exemplo.com/dados", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ nome: "João", email: "joao@email.com" }),
})
  .then((response) => response.json())
  .then((data) => console.log(data));
```

### Promises vs Async/Await

**Promises** são objetos que representam uma operação que pode completar no futuro.

```javascript
// Com Promises
function buscarDados() {
  return fetch("/api/dados")
    .then((res) => res.json())
    .then((data) => console.log(data));
}

// Com Async/Await (mais legível)
async function buscarDados() {
  const res = await fetch("/api/dados");
  const data = await res.json();
  console.log(data);
}
```

**Melhor usar Async/Await** porque parece código normal, não "pirâmide de callbacks".

### LocalStorage - Guardar Dados no Navegador

```javascript
// Guardar
localStorage.setItem("token", "abc123xyz");

// Pegar
const token = localStorage.getItem("token");

// Remover
localStorage.removeItem("token");

// Limpar tudo
localStorage.clear();
```

**Útil para:** guardar token de autenticação, dados do usuário, preferências.

### Event Listeners - Ouvir Cliques e Eventos

```javascript
// Quando usuário clica em um botão
const btn = document.getElementById("meuBotao");
btn.addEventListener("click", () => {
  console.log("Botão foi clicado!");
});

// Quando form é submetido
const form = document.getElementById("meuForm");
form.addEventListener("submit", (e) => {
  e.preventDefault(); // Evita recarregar página
  console.log("Form foi enviado!");
});

// Quando página carrega
document.addEventListener("DOMContentLoaded", () => {
  console.log("Página completamente carregada!");
});
```

### Manipular DOM - Mudar Elementos HTML

```javascript
// Pegar elemento
const elemento = document.getElementById("meuElemento");

// Mostrar/Esconder
elemento.style.display = "none"; // Esconde
elemento.style.display = "block"; // Mostra

// Mudar texto
elemento.textContent = "Novo texto";

// Mudar HTML (cuidado com segurança!)
elemento.innerHTML = "<p>Novo HTML</p>";

// Adicionar classe CSS
elemento.classList.add("ativo");

// Remover classe CSS
elemento.classList.remove("ativo");

// Alternar classe CSS
elemento.classList.toggle("ativo");
```

---

## 🎨 Como Funciona o Frontend

### Fluxo de uma Página

1. **HTML carrega** no navegador
2. **CSS é aplicado** ao visual
3. **JavaScript executa:**
   - `DOMContentLoaded` event dispara
   - Listeners são configurados
   - Dados são carregados do servidor
   - Página é preenchida com dados

### Exemplo: Página Inicial

```javascript
// 1. Quando página carrega
document.addEventListener("DOMContentLoaded", () => {
  loadPopularServices();
  setupHomeListeners();
});

// 2. Carregar serviços do servidor
async function loadPopularServices() {
  const result = await searchServices(""); // Chamar API
  const services = result.data.services;

  // 3. Renderizar na página
  const container = document.getElementById("servicesContainer");
  container.innerHTML = services
    .map(
      (service) => `
    <div>
      <h3>${service.name}</h3>
      <p>${service.category}</p>
    </div>
  `,
    )
    .join("");
}

// 4. Setup listeners para interação
function setupHomeListeners() {
  const searchForm = document.getElementById("searchForm");
  searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    // Fazer something quando form é submetido
  });
}
```

### Autenticação - Como Funciona

1. Usuário faz login
2. Servidor valida email/senha
3. Servidor retorna **token** (chave de acesso)
4. App guarda token no `localStorage`
5. Token é enviado em cada requisição depois
6. Servidor verifica token para saber quem está pedindo

```javascript
// Login - Salvar token
async function loginUser(email, password) {
  const res = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  localStorage.setItem("token", data.token); // Guardar token!
}

// Fazer requisição com token
fetch("/api/bookings", {
  headers: {
    Authorization: `Bearer ${localStorage.getItem("token")}`, // Enviar token
  },
});
```

---

## 🔌 Como Integrar com o Backend

### URLs da API

Todas as requisições vão para: `http://localhost:3000/api`

#### Autenticação

```javascript
POST   /api/auth/register      // Criar conta
POST   /api/auth/login         // Fazer login

// Resposta de login:
{
  "token": "abc123xyz...",
  "user": {
    "id": 1,
    "name": "João Silva",
    "email": "joao@email.com"
  }
}
```

#### Serviços

```javascript
GET    /api/services                     // Listar todos
GET    /api/services?search=barbearia    // Buscar
GET    /api/services?category=barbearia  // Por categoria
GET    /api/services/1                   // Detalhes de um
GET    /api/categories                   // Listar categorias
```

#### Agendamentos

```javascript
GET    /api/bookings                     // Meus agendamentos
POST   /api/bookings                     // Criar novo
PUT    /api/bookings/1                   // Atualizar
DELETE /api/bookings/1                   // Cancelar
GET    /api/bookings/available-slots?serviceId=1&date=2026-02-20  // Horários livres
```

#### Perfil

```javascript
GET / api / user; // Dados do usuário
PUT / api / user / profile; // Atualizar perfil
```

### Estructura Esperada do Backend

**Em `backend/prisma/schema.prisma`**, você precisa de:\*\*

```prisma
model User {
  id            Int       @id @default(autoincrement())
  name          String
  email         String    @unique
  password      String    // Senha com hash!
  phone         String?
  createdAt     DateTime  @default(now())
  bookings      Booking[]
}

model Service {
  id            Int       @id @default(autoincrement())
  name          String
  category      String    // "barbearia", "salao", etc
  description   String?
  image         String?   // URL da imagem
  price         Float
  duration      Int       // Em minutos
  rating        Float?    // 4.5, 4.8, etc
  amenities     String?   // JSON array
  createdAt     DateTime  @default(now())
  bookings      Booking[]
}

model Booking {
  id            Int       @id @default(autoincrement())
  userId        Int
  user          User      @relation(fields: [userId], references: [id])
  serviceId     Int
  service       Service   @relation(fields: [serviceId], references: [id])
  date          String    // "2026-02-20"
  time          String    // "10:00"
  status        String    @default("confirmed")  // ou "cancelled"
  notes         String?
  createdAt     DateTime  @default(now())
}
```

---

## 🚀 Como Usar

### 1. Setup do Backend (Express + Prisma)

```bash
cd backend
npm install
# Criar arquivo .env com DATABASE_URL
npx prisma db push    # Criar banco de dados
npm start             # Iniciar servidor (porta 3000)
```

### 2. Abrir Frontend no VS Code

```bash
# No VS Code, usar extensão Live Server:
# 1. Clicar com botão direito em index.html
# 2. "Open with Live Server"
# Ou: clique em "Go Live" no canto inferior
```

### 3. Testar Fluxo Completo

1. **Página Inicial** → Vê serviços populares
2. **Busca** → Digita e filtra
3. **Clica em "Agendar"** → Redireciona para login (se não logado)
4. **Login/Registro** → Cria conta e faz login
5. **Agendamento** → Seleciona data/hora e confirma
6. **Perfil** → Vê seus agendamentos

---

## 📖 Guia de Aprendizado por Arquivo

### `api.js` - Aprender Sobre

- **Fetch API** - como fazer requisições HTTP
- **Async/Await** - código assíncrono
- **Headers e Authentication** - enviar token
- **Tratamento de erros** - try/catch

### `auth.js` - Aprender Sobre

- **localStorage** - guardar dados no navegador
- **DOM manipulation** - mudar elementos HTML
- **Event listeners** - ouvir eventos
- **Autenticação** - fluxo login/logout

### `search.js` - Aprender Sobre

- **Array methods** - map(), filter(), sort()
- **Template strings** - `` `HTML ${variable}` ``
- **Event delegation** - listeners dinâmicos
- **Renderização dinâmica** - gerar HTML com dados

### `booking.js` - Aprender Sobre

- **Form validation** - validar inputs
- **Date handling** - trabalhar com datas
- **Complex logic** - fluxo de agendamento
- **State management** - rastrear seleções

### `profile.js` - Aprender Sobre

- **Tab navigation** - alternar abas
- **CRUD operations** - Create, Read, Update, Delete
- **Data formatting** - formatar dados para mostrar
- **Conditional rendering** - mostrar/esconder elementos

---

## 🐛 Debug e Troubleshooting

### "Erro de CORS"

**Causa:** Frontend tentando acessar API de domínio diferente

**Solução:** Backend deve ter CORS habilitado:

```javascript
const cors = require("cors");
app.use(cors());
```

### "Token não funciona"

**Verificar:**

- Token está salvo em `localStorage` ?
- Token está sendo enviado no header ?
- Token não expirou ?

```javascript
console.log(localStorage.getItem("token")); // Ver token
```

### "Página branca, sem conteúdo"

**Verificar:**

- Console (F12 → Console) tem erros?
- API está respondendo? (Abrir Network tab)
- HTML tem IDs corretos? (getElementById)

---

## 💡 Próximos Passos

### Backend - O que Precisa Implementar

- [ ] Autenticação (login/registro)
- [ ] CRUD de Serviços
- [ ] CRUD de Agendamentos
- [ ] Validações de horários
- [ ] Envio de email (Nodemailer)
- [ ] Envio de WhatsApp (Twilio)

### Frontend - O que Pode Melhorar

- [ ] Adicionar validação de CPF
- [ ] Filtros mais avançados (preço, distância)
- [ ] Avaliações de usuários
- [ ] Sistema de favoritos
- [ ] Dark mode
- [ ] Responsivo para mobile

---

## 📞 Recursos Úteis

- **MDN JavaScript:** https://developer.mozilla.org/en-US/docs/Web/JavaScript
- **Fetch API:** https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API
- **CSS Flexbox:** https://flexboxfroggy.com/
- **Express.js:** https://expressjs.com/
- **Prisma:** https://www.prisma.io/docs/

---

## 🎓 Dicas de Aprendizado

1. **Leia o código comentado** - cada linha tem explicação
2. **Use Console (F12)** - veja o que está acontecendo
3. **Teste pequenas mudanças** - não mude tudo de uma vez
4. **Use DevTools** - Network tab para ver requisições
5. **Pesquise** - Stack Overflow quando não entender

---

## 📝 Licença

Projeto educacional - use livremente!

---

**Bom desenvolvimento! 🚀**
