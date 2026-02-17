/**
 * ========================================
 * HOME.JS - LÓGICA DA PÁGINA INICIAL
 * ========================================
 *
 * Responsável por:
 * - Carregar e mostrar serviços populares
 * - Gerenciar busca e filtros
 * - Fazer redirecionamento de cliques
 */

/**
 * Carregar serviços populares ao iniciar
 */
async function loadPopularServices() {
  const servicesContainer = document.getElementById("servicesContainer");

  if (!servicesContainer) return;

  // Mostrar loading
  servicesContainer.innerHTML =
    '<div class="empty-state"><div class="empty-state-icon">⏳</div><p>Carregando serviços...</p></div>';

  // Buscar serviços (sem filtro, apenas populares)
  const result = await searchServices("");

  if (result.success) {
    const services = result.data.services || result.data || [];

    // Mostrar apenas os primeiros 6
    const popularServices = services.slice(0, 6);

    if (popularServices.length === 0) {
      servicesContainer.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">🔍</div>
          <p>Nenhum serviço disponível no momento</p>
        </div>
      `;
      return;
    }

    // Renderizar
    servicesContainer.innerHTML = popularServices
      .map(
        (service) => `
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
    `,
      )
      .join("");
  } else {
    servicesContainer.innerHTML =
      '<div class="empty-state"><p>Erro ao carregar serviços</p></div>';
  }
}

/**
 * Setup listeners da página inicial
 */
function setupHomeListeners() {
  // Busca
  const searchForm = document.getElementById("searchForm");
  if (searchForm) {
    searchForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const searchInput = document.getElementById("searchInput");
      const searchTerm = searchInput.value.trim();

      // Redirecionar para página de busca com termo
      window.location.href = `search.html?q=${encodeURIComponent(searchTerm)}`;
    });
  }

  // Categorias
  const categoryBtns = document.querySelectorAll(".category-btn");
  categoryBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const category = btn.dataset.category;

      // Redirecionar para busca filtrando por categoria
      window.location.href = `search.html?category=${encodeURIComponent(category)}`;
    });
  });
}

/**
 * Executar quando página carrega
 */
document.addEventListener("DOMContentLoaded", () => {
  loadPopularServices();
  setupHomeListeners();
});
