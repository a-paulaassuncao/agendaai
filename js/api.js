/**
 * ========================================
 * API.JS - COMUNICAÇÃO COM O BACKEND
 * ========================================
 *
 * Este arquivo contém todas as funções para se comunicar
 * com o backend/servidor via HTTP requests (fetch).
 *
 * O que é Fetch?
 * ==============
 * Fetch é uma função JavaScript moderna que permite:
 * - Enviar dados (POST)
 * - Receber dados (GET)
 * - Fazer operações no servidor
 *
 * Sintaxe básica:
 * fetch(URL, {
 *   method: 'GET' ou 'POST' ou 'PUT' ou 'DELETE'
 *   headers: { 'Content-Type': 'application/json' }
 *   body: JSON.stringify(dados) // apenas para POST/PUT
 * })
 */

// URL base do servidor (ajuste conforme necessário)
const API_BASE_URL = "http://localhost:3000/api";

/**
 * Função auxiliar para fazer requisições
 *
 * @param {string} endpoint - Caminho da API (ex: '/auth/login')
 * @param {string} method - Tipo de requisição ('GET', 'POST', 'PUT', 'DELETE')
 * @param {object} body - Dados a enviar (opcional, só para POST/PUT)
 * @returns {Promise} - Promessa com a resposta do servidor
 */
async function apiCall(endpoint, method = "GET", body = null) {
  try {
    // Configurar opções da requisição
    const options = {
      method,
      headers: {
        "Content-Type": "application/json",
      },
    };

    // Se tem token, adicionar ao cabeçalho de autenticação
    const token = localStorage.getItem("token");
    if (token) {
      options.headers["Authorization"] = `Bearer ${token}`;
    }

    // Se tem body, converter para JSON
    if (body && (method === "POST" || method === "PUT")) {
      options.body = JSON.stringify(body);
    }

    // Fazer a requisição
    const response = await fetch(`${API_BASE_URL}${endpoint}`, options);

    // Se resposta não é ok (200-299), lançar erro
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    // Converter resposta para JSON e retornar
    const data = await response.json();
    return { success: true, data };
  } catch (error) {
    console.error("API Error:", error);
    return { success: false, error: error.message };
  }
}

/**
 * ===========================
 * FUNÇÕES DE AUTENTICAÇÃO
 * ===========================
 */

/**
 * Fazer login com email e senha
 */
async function loginUser(email, password) {
  return apiCall("/auth/login", "POST", { email, password });
}

/**
 * Registrar novo usuário
 */
async function registerUser(name, email, password) {
  return apiCall("/auth/register", "POST", { name, email, password });
}

/**
 * Atualizar informações do perfil
 */
async function updateProfile(name, email, phone = null) {
  return apiCall("/user/profile", "PUT", { name, email, phone });
}

/**
 * ===========================
 * FUNÇÕES DE SERVIÇOS
 * ===========================
 */

/**
 * Buscar serviços (com filtros opcionais)
 *
 * @param {string} search - Termo de busca (opcional)
 * @param {string} category - Categoria para filtrar (opcional)
 * @returns {Promise} - Lista de serviços
 */
async function searchServices(search = "", category = "") {
  let endpoint = "/services";

  // Adicionar parâmetros à URL se fornecidos
  const params = new URLSearchParams();
  if (search) params.append("search", search);
  if (category) params.append("category", category);

  if (params.toString()) {
    endpoint += "?" + params.toString();
  }

  return apiCall(endpoint, "GET");
}

/**
 * Pegar detalhes de um serviço específico
 */
async function getServiceDetails(serviceId) {
  return apiCall(`/services/${serviceId}`, "GET");
}

/**
 * Pegar categorias disponíveis
 */
async function getCategories() {
  return apiCall("/categories", "GET");
}

/**
 * ===========================
 * FUNÇÕES DE AGENDAMENTOS
 * ===========================
 */

/**
 * Criar novo agendamento
 *
 * @param {object} bookingData - {
 *   serviceId: número,
 *   date: '2026-02-20',
 *   time: '10:00',
 *   professionalId: número (opcional),
 *   notes: 'observações'
 * }
 */
async function createBooking(bookingData) {
  return apiCall("/bookings", "POST", bookingData);
}

/**
 * Pegar todos os agendamentos do usuário
 */
async function getUserBookings() {
  return apiCall("/bookings", "GET");
}

/**
 * Atualizar agendamento existente
 */
async function updateBooking(bookingId, bookingData) {
  return apiCall(`/bookings/${bookingId}`, "PUT", bookingData);
}

/**
 * Cancelar agendamento
 */
async function cancelBooking(bookingId) {
  return apiCall(`/bookings/${bookingId}`, "DELETE");
}

/**
 * Pegar horários disponíveis para um serviço em uma data
 */
async function getAvailableSlots(serviceId, date) {
  const params = new URLSearchParams({ serviceId, date });
  return apiCall(`/bookings/available-slots?${params.toString()}`, "GET");
}

/**
 * ===========================
 * FUNÇÕES DE USUÁRIO
 * ===========================
 */

/**
 * Pegar informações do usuário logado
 */
async function getCurrentUser() {
  return apiCall("/user", "GET");
}

/**
 * Fazer logout (apenas remove token local, backend pode requerer mais)
 */
function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  window.location.href = "index.html";
}

/**
 * Verificar se usuário está logado
 */
function isLoggedIn() {
  return !!localStorage.getItem("token");
}

/**
 * Pegar token salvo
 */
function getToken() {
  return localStorage.getItem("token");
}

/**
 * Pegar usuário salvo no localStorage
 */
function getStoredUser() {
  const user = localStorage.getItem("user");
  return user ? JSON.parse(user) : null;
}
