/**
 * ========================================
 * BOOKING.JS - LÓGICA DE AGENDAMENTO
 * ========================================
 *
 * Responsável por:
 * - Carregar detalhes do serviço
 * - Mostrar horários disponíveis
 * - Validar formulário
 * - Criar agendamento no servidor
 * - Atualizar resumo do agendamento
 */

let selectedService = null;
let selectedDate = null;
let selectedTime = null;
let selectedProfessional = null;

/**
 * Carregar detalhes do serviço ao iniciar página
 */
async function loadServiceDetails() {
  // Pegar ID do serviço guardado em sessionStorage
  const serviceId = sessionStorage.getItem("selectedServiceId");

  if (!serviceId) {
    // Se não tem ID, voltar para home
    window.location.href = "index.html";
    return;
  }

  // Verificar se usuário está logado
  if (!isLoggedIn()) {
    // Redirecionar para login
    window.location.href = "login.html?redirect=booking.html";
    return;
  }

  // Preenchedor visual de carregamento
  const container = document.getElementById("bookingContainer");
  if (container) {
    container.innerHTML =
      '<div class="empty-state"><p>Carregando serviço...</p></div>';
  }

  // Buscar detalhes do serviço
  const result = await getServiceDetails(serviceId);

  if (result.success) {
    selectedService = result.data;
    renderServiceDetails();
    setupBookingListeners();
  } else {
    alert("Erro ao carregar serviço. Tente novamente.");
    history.back();
  }
}

/**
 * Renderizar detalhes do serviço na página
 *
 * Isto preenche todos os campos com dados reais do servidor
 */
function renderServiceDetails() {
  if (!selectedService) return;

  // Atualizar elementos HTML
  document.getElementById("serviceImage").src =
    selectedService.image || "https://via.placeholder.com/400x300";
  document.getElementById("serviceName").textContent = selectedService.name;
  document.getElementById("serviceCategory").textContent =
    selectedService.category || "Serviço";
  document.getElementById("serviceDuration").textContent =
    `${selectedService.duration || 60} min`;
  document.getElementById("servicePrice").textContent =
    `R$ ${(selectedService.price || 0).toFixed(2)}`;
  document.getElementById("serviceRating").textContent =
    `⭐ ${selectedService.rating || 4.5}`;
  document.getElementById("serviceDescription").textContent =
    selectedService.description || "Sem descrição";

  // Comodidades (amenities)
  const amenitiesList = document.getElementById("amenitiesList");
  if (selectedService.amenities && selectedService.amenities.length > 0) {
    amenitiesList.innerHTML = selectedService.amenities
      .map(
        (amenity) => `
      <div class="amenity">
        <span class="amenity-icon">${getAmenityIcon(amenity)}</span>
        <span class="amenity-name">${amenity}</span>
      </div>
    `,
      )
      .join("");
  }

  // Preencher resumo inicial
  updateBookingSummary();
}

/**
 * Helper: Pegar icone da comodidade
 */
function getAmenityIcon(amenity) {
  const icons = {
    wifi: "📡",
    estacionamento: "🅿️",
    banheiro: "🚻",
    climatizado: "❄️",
    tv: "📺",
    café: "☕",
  };
  return icons[amenity.toLowerCase()] || "✓";
}

/**
 * Setup dos listeners do formulário de agendamento
 */
function setupBookingListeners() {
  // Data changed
  const dateInput = document.getElementById("appointmentDate");
  if (dateInput) {
    dateInput.addEventListener("change", async (e) => {
      selectedDate = e.target.value;
      await loadAvailableSlots();
      updateBookingSummary();
    });

    // Definir data mínima como hoje
    const today = new Date().toISOString().split("T")[0];
    dateInput.min = today;
  }

  // Formulário submit
  const bookingForm = document.getElementById("bookingForm");
  if (bookingForm) {
    bookingForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      await submitBooking();
    });
  }

  // Tab navigation
  const tabBtns = document.querySelectorAll(".tab-btn");
  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const tabName = btn.dataset.tab;

      // Remove active de todos
      tabBtns.forEach((b) => b.classList.remove("active"));
      // Adiciona ao clicado
      btn.classList.add("active");

      // Mostra tab correspondente
      document.querySelectorAll(".tab-content").forEach((content) => {
        content.classList.remove("active");
      });
      document.querySelector(`[data-tab="${tabName}"]`).classList.add("active");
    });
  });
}

/**
 * Carregar horários disponíveis para a data selecionada
 */
async function loadAvailableSlots() {
  if (!selectedDate || !selectedService) return;

  const timeSlotsContainer = document.getElementById("timeSlotsContainer");
  timeSlotsContainer.innerHTML = "<p>Carregando horários...</p>";

  // Chamar API
  const result = await getAvailableSlots(selectedService.id, selectedDate);

  if (result.success) {
    const slots = result.data.slots || generateDefaultSlots();
    renderTimeSlots(slots);
  } else {
    timeSlotsContainer.innerHTML = "<p>Nenhum horário disponível nesse dia</p>";
  }
}

/**
 * Gerar horários padrão se API não retornar
 * (Útil para testes, substitua depois)
 */
function generateDefaultSlots() {
  const slots = [];
  for (let i = 9; i < 18; i++) {
    slots.push({
      time: `${String(i).padStart(2, "0")}:00`,
      available: Math.random() > 0.3, // 70% disponível
    });
  }
  return slots;
}

/**
 * Renderizar botões de horário
 */
function renderTimeSlots(slots) {
  const container = document.getElementById("timeSlotsContainer");

  container.innerHTML = slots
    .map(
      (slot) => `
    <button 
      type="button"
      class="time-slot ${slot.available ? "" : "disabled"}" 
      ${!slot.available ? "disabled" : ""}
      onclick="selectTime('${slot.time}')"
    >
      ${slot.time}
    </button>
  `,
    )
    .join("");
}

/**
 * Quando usuário seleciona um horário
 */
function selectTime(time) {
  selectedTime = time;

  // Remover seleção anterior
  document.querySelectorAll(".time-slot").forEach((btn) => {
    btn.classList.remove("selected");
  });

  // Marcar novo como selecionado
  event.target.classList.add("selected");

  updateBookingSummary();
}

/**
 * Selecionar profissional (opcional)
 */
function selectProfessional(professionalId) {
  selectedProfessional = professionalId;

  // Atualizar UI
  document.querySelectorAll(".professional-option").forEach((opt) => {
    opt.classList.remove("selected");
  });

  if (event.target.closest(".professional-option")) {
    event.target.closest(".professional-option").classList.add("selected");
  }

  updateBookingSummary();
}

/**
 * Atualizar o resumo do agendamento
 *
 * O resumo mostra um resuminho do que foi selecionado
 */
function updateBookingSummary() {
  if (!selectedService) return;

  document.getElementById("summaryService").textContent = selectedService.name;
  document.getElementById("summaryDate").textContent = selectedDate
    ? new Date(selectedDate).toLocaleDateString("pt-BR")
    : "-";
  document.getElementById("summaryTime").textContent = selectedTime || "-";
  document.getElementById("summaryDuration").textContent =
    `${selectedService.duration || 60} min`;
  document.getElementById("summaryPrice").textContent =
    `R$ ${(selectedService.price || 0).toFixed(2)}`;
}

/**
 * Submeter formulário e criar agendamento
 */
async function submitBooking() {
  // Validar campos obrigatórios
  if (!selectedDate || !selectedTime) {
    showAlert("Por favor, selecione uma data e horário", "error");
    return;
  }

  // Preparar dados
  const notesTextarea = document.getElementById("notes");
  const notes = notesTextarea ? notesTextarea.value.trim() : "";

  const bookingData = {
    serviceId: selectedService.id,
    date: selectedDate,
    time: selectedTime,
    professionalId: selectedProfessional || null,
    notes: notes,
  };

  // Mostrar loading
  const submitBtn = document.getElementById("submitBtn");
  const submitText = document.getElementById("submitText");
  const submitSpinner = document.getElementById("submitSpinner");

  submitBtn.disabled = true;
  submitText.style.display = "none";
  submitSpinner.style.display = "inline-block";

  // Enviar ao servidor
  const result = await createBooking(bookingData);

  submitBtn.disabled = false;
  submitText.style.display = "inline";
  submitSpinner.style.display = "none";

  if (result.success) {
    showAlert("Agendamento confirmado! Você será redirecionado...", "success");

    // Limpar sessionStorage
    sessionStorage.removeItem("selectedServiceId");

    // Redirecionar após 2 segundos
    setTimeout(() => {
      window.location.href = "profile.html";
    }, 2000);
  } else {
    showAlert(result.error || "Erro ao criar agendamento", "error");
  }
}

/**
 * Função auxiliar para mostrar alertas
 */
function showAlert(message, type) {
  const alertContainer = document.getElementById("alertContainer");
  if (!alertContainer) return;

  const alert = document.createElement("div");
  alert.className = `alert alert-${type}`;
  alert.innerHTML = `<span>${message}</span>`;

  alertContainer.appendChild(alert);

  setTimeout(() => {
    alert.style.opacity = "0";
    alert.style.transition = "opacity 0.3s";
    setTimeout(() => alert.remove(), 300);
  }, 5000);
}

/**
 * Carregar dados quando página abre
 */
document.addEventListener("DOMContentLoaded", () => {
  loadServiceDetails();
});
