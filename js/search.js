/**
 * ========================================
 * SEARCH.JS - LÓGICA DE BUSCA E FILTROS
 * ========================================
 *
 * Responsável por:
 * - Buscar serviços conforme digitado
 * - Filtrar por categoria
 * - Renderizar resultados
 * - Detalhes ao clicar em um serviço
 */

let currentPage = "home"; // Controlar qual página está usando search
let currentFilter = "all"; // Filtro ativo
let allServices = []; // Cache dos serviços

/**
 * Renderizar um card de serviço
 *
 * O que é um "card"? É a caixa visual que mostra informações
 * de um serviço (foto, nome, avaliação, etc)
 */
function renderServiceCard(service) {
  return `
    <div class="service-card" onclick="selectService(${service.id})">
      <img 
        src="${service.image || "https://via.placeholder.com/250x180?text=" + service.name}" 
        alt="${service.name}" 
        class="service-image" 
      />
      <div class="service-info">
        <h3 class="service-name">${service.name}</h3>
        <p class="service-category">${service.category || "Serviço"}</p>
        <div class="service-footer">
          <span class="service-rating">⭐ ${service.rating || 4.5}</span>
          <button class="service-btn" onclick="selectService(${service.id}); event.stopPropagation();">Agendar</button>
        </div>
      </div>
    </div>
  `;
}

/**
 * Buscar serviços no servidor
 */
async function performSearch(term = "", searchPage = "search") {
  currentPage = searchPage;

  // Mostrar loading
  const container =
    document.getElementById("searchResultsContainer") ||
    document.getElementById("servicesContainer");
  if (container) {
    container.innerHTML =
      '<div class="empty-state"><div class="empty-state-icon">⏳</div><p>Carregando...</p></div>';
  }

  // Chamar API para buscar
  const result = await searchServices(
    term,
    currentFilter === "all" ? "" : currentFilter,
  );

  if (result.success) {
    allServices = result.data.services || result.data || [];
    renderServices(allServices);
  } else {
    container.innerHTML =
      '<div class="empty-state"><div class="empty-state-icon">❌</div><p>Erro ao buscar serviços</p></div>';
  }
}

/**
 * Renderizar lista de serviços
 */
function renderServices(services) {
  const container =
    document.getElementById("searchResultsContainer") ||
    document.getElementById("servicesContainer");

  if (!container) return;

  if (services.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">🔍</div>
        <p>Nenhum serviço encontrado</p>
      </div>
    `;
    return;
  }

  // Renderizar cards para cada serviço
  container.innerHTML = services
    .map((service) => renderServiceCard(service))
    .join("");
}

/**
 * Selecionar um serviço e ir para agendamento
 */
function selectService(serviceId) {
  // Guardar ID do serviço selecionado
  sessionStorage.setItem("selectedServiceId", serviceId);

  // Se não está logado, redirecionar para login
  if (!isLoggedIn()) {
    window.location.href = "login.html?redirect=booking.html";
    return;
  }

  // Redirecionar para página de agendamento
  window.location.href = "booking.html";
}

/**
 * Setup dos listeners (ouvintes de eventos) para busca
 */
function setupSearchListeners() {
  // Buscar quando submete form
  const searchForm = document.getElementById("searchForm");
  if (searchForm) {
    searchForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const searchInput = document.getElementById("searchInput");
      const searchTerm = searchInput.value.trim();
      await performSearch(searchTerm, "search");
    });
  }

  // Botões de categoria/filtro
  const categoryBtns = document.querySelectorAll(".category-btn");
  categoryBtns.forEach((btn) => {
    btn.addEventListener("click", async (e) => {
      // Remove active de todos
      categoryBtns.forEach((b) => b.classList.remove("active"));
      // Adiciona active ao clicado
      btn.classList.add("active");

      // Pegar filtro
      const filter = btn.dataset.category || btn.dataset.filter;
      currentFilter = filter;

      const searchInput = document.getElementById("searchInput");
      const searchTerm = searchInput ? searchInput.value.trim() : "";

      await performSearch(
        searchTerm,
        document.body.classList.contains("search-page") ? "search" : "home",
      );
    });
  });

  // Ordenação (se existir)
  const sortBy = document.getElementById("sortBy");
  if (sortBy) {
    sortBy.addEventListener("change", (e) => {
      const sortType = e.target.value;

      // Simples ordenação local
      if (sortType === "rating") {
        allServices.sort((a, b) => (b.rating || 0) - (a.rating || 0));
      } else if (sortType === "newest") {
        allServices.sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
        );
      }

      renderServices(allServices);
    });
  }
}

/**
 * Carregar serviços ao iniciar página
 */
document.addEventListener("DOMContentLoaded", async () => {
  // Se está na página de busca ou home, carregar serviços
  if (
    document.getElementById("searchResultsContainer") ||
    document.getElementById("servicesContainer")
  ) {
    await performSearch(
      "",
      document.title.includes("Buscar") ? "search" : "home",
    );
  }

  // Setup listeners
  setupSearchListeners();
});
