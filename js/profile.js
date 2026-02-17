/**
 * ========================================
 * PROFILE.JS - LÓGICA DO PERFIL DO USUÁRIO
 * ========================================
 *
 * Responsável por:
 * - Carregar dados do usuário
 * - Mostrar agendamentos
 * - Permitir edição de perfil
 * - Cancelar ou reagendar
 */

let currentUser = null;

/**
 * Carregar dados do usuário ao abrir página
 */
async function loadUserProfile() {
  // Verificar autenticação
  if (!isLoggedIn()) {
    window.location.href = "login.html";
    return;
  }

  // Pegar usuário do localStorage primeiro (rápido)
  currentUser = getStoredUser();
  renderUserProfile();

  // Depois buscar dados atualizados do servidor
  const result = await getCurrentUser();
  if (result.success) {
    currentUser = result.data;
    localStorage.setItem("user", JSON.stringify(currentUser));
    renderUserProfile();
  }

  // Carregar agendamentos
  await loadUserAppointments();
}

/**
 * Renderizar informações do perfil
 */
function renderUserProfile() {
  if (!currentUser) return;

  document.getElementById("profileName").textContent =
    currentUser.name || "Seu Nome";
  document.getElementById("profileEmail").textContent =
    currentUser.email || "seu@email.com";

  // Avatar - usar inicial do nome ou gravatar
  const initials = currentUser.name
    ? currentUser.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
    : "U";

  document.getElementById("profileAvatar").style.backgroundColor =
    "#" + Math.floor(Math.random() * 16777215).toString(16);
  document.getElementById("profileAvatar").style.display = "flex";
  document.getElementById("profileAvatar").style.alignItems = "center";
  document.getElementById("profileAvatar").style.justifyContent = "center";
  document.getElementById("profileAvatar").style.fontSize = "2rem";
  document.getElementById("profileAvatar").textContent = initials;

  // Preencher campos de edição
  document.getElementById("editName").value = currentUser.name || "";
  document.getElementById("editEmail").value = currentUser.email || "";
  document.getElementById("editPhone").value = currentUser.phone || "";
}

/**
 * Alternar modo de edição do perfil
 */
function toggleEditMode() {
  const editForm = document.getElementById("editProfileForm");

  if (editForm.style.display === "none") {
    editForm.style.display = "block";
  } else {
    editForm.style.display = "none";
  }
}

/**
 * Carregar agendamentos do usuário
 */
async function loadUserAppointments() {
  const appointmentsList = document.getElementById("appointmentsList");
  appointmentsList.innerHTML = "<p>Carregando agendamentos...</p>";

  // Buscar agendamentos
  const result = await getUserBookings();

  if (result.success && result.data.bookings) {
    const bookings = result.data.bookings;

    if (bookings.length === 0) {
      appointmentsList.innerHTML = `
        <div class="empty-appointments">
          <div class="empty-icon">📅</div>
          <p>Você ainda não tem agendamentos</p>
          <a href="search.html" class="empty-action">Buscar Serviços</a>
        </div>
      `;
      return;
    }

    // Renderizar cada agendamento
    appointmentsList.innerHTML = bookings
      .map((booking) => renderAppointmentCard(booking))
      .join("");

    // Adicionar listeners aos botões
    document.querySelectorAll(".btn-cancel").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const bookingId = e.target.dataset.bookingId;
        cancelAppointment(bookingId);
      });
    });

    document.querySelectorAll(".btn-reschedule").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const bookingId = e.target.dataset.bookingId;
        rescheduleAppointment(bookingId);
      });
    });
  } else {
    appointmentsList.innerHTML = "<p>Erro ao carregar agendamentos</p>";
  }
}

/**
 * Renderizar um card de agendamento
 */
function renderAppointmentCard(booking) {
  // Determinar status
  const bookingDate = new Date(booking.date + "T" + booking.time);
  const now = new Date();

  let status = "pending";
  let statusText = "Pendente";
  let statusClass = "status-pending";

  if (booking.status === "cancelled") {
    statusText = "Cancelado";
    statusClass = "status-cancelled";
    status = "cancelled";
  } else if (bookingDate < now) {
    statusText = "Concluído";
    statusClass = "status-confirmed";
    status = "completed";
  } else {
    statusText = "Confirmado";
    statusClass = "status-confirmed";
    status = "confirmed";
  }

  const formattedDate = new Date(booking.date).toLocaleDateString("pt-BR");
  const dateTime = `${formattedDate} às ${booking.time}`;

  return `
    <div class="appointment-card">
      <div class="appointment-status">
        <div class="status-badge ${statusClass}">${statusText}</div>
      </div>

      <div class="appointment-info">
        <div class="appointment-service">${booking.serviceName || "Serviço"}</div>
        <div class="appointment-business">${booking.businessName || "Negócio"}</div>
        <div class="appointment-datetime">📅 ${dateTime}</div>
        ${booking.notes ? `<div class="appointment-notes">Notas: ${booking.notes}</div>` : ""}
      </div>

      <div class="appointment-actions">
        ${
          status !== "cancelled" && bookingDate > now
            ? `
          <button class="action-btn btn-reschedule" data-booking-id="${booking.id}">Remarcar</button>
          <button class="action-btn btn-cancel" data-booking-id="${booking.id}">Cancelar</button>
        `
            : ""
        }
      </div>
    </div>
  `;
}

/**
 * Cancelar um agendamento
 */
async function cancelAppointment(bookingId) {
  if (!confirm("Tem certeza que deseja cancelar esse agendamento?")) {
    return;
  }

  const result = await cancelBooking(bookingId);

  if (result.success) {
    showAlert("Agendamento cancelado", "success");
    await loadUserAppointments();
  } else {
    showAlert("Erro ao cancelar agendamento", "error");
  }
}

/**
 * Reagendar um agendamento
 */
function rescheduleAppointment(bookingId) {
  // Salvar ID para usar na página de reagendamento
  sessionStorage.setItem("rescheduleBookingId", bookingId);

  // Redirecionar para página de agendamento
  window.location.href = "booking.html";
}

/**
 * Salvar alterações do perfil
 */
async function saveProfileChanges() {
  const name = document.getElementById("editName").value.trim();
  const email = document.getElementById("editEmail").value.trim();
  const phone = document.getElementById("editPhone").value.trim();

  if (!name || !email) {
    showAlert("Nome e email são obrigatórios", "error");
    return;
  }

  const result = await updateProfile(name, email, phone);

  if (result.success) {
    currentUser = result.data;
    localStorage.setItem("user", JSON.stringify(currentUser));
    renderUserProfile();
    toggleEditMode();
    showAlert("Perfil atualizado com sucesso", "success");
  } else {
    showAlert("Erro ao atualizar perfil", "error");
  }
}

/**
 * Mostrar alerta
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
 * Setup dos listeners quando página carrega
 */
document.addEventListener("DOMContentLoaded", () => {
  // Verificar autenticação
  if (!isLoggedIn()) {
    window.location.href = "login.html";
    return;
  }

  // Carregar dados do usuário
  loadUserProfile();

  // Formulário de edição
  const profileEditForm = document.getElementById("profileEditForm");
  if (profileEditForm) {
    profileEditForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      await saveProfileChanges();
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
      const activeTab = document.querySelector(`[data-tab="${tabName}"]`);
      if (activeTab) {
        activeTab.classList.add("active");
      }
    });
  });

  // Botão de logout
  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", logout);
  }
});
