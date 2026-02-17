/**
 * ========================================
 * AUTH.JS - GERENCIAMENTO DE AUTENTICAÇÃO
 * ========================================
 *
 * Este arquivo cuida de:
 * - Verificar se o usuário está logado
 * - Atualizar a navbar com o estado de autenticação
 * - Redirecionar para login se necessário
 * - Guardar dados do usuário
 */

/**
 * Atualizar barra de navegação conforme o estado de autenticação
 *
 * Lógica:
 * Se usuário logado → mostra link de Perfil + Botão Sair
 * Se não logado → mostra link de Login
 */
function updateNavbar() {
  const isLogged = isLoggedIn();

  // Elements da navbar
  const navLogin = document.getElementById("navLogin");
  const navProfile = document.getElementById("navProfile");
  const navLogout = document.getElementById("navLogout");

  if (isLogged) {
    // Usuario logado
    if (navLogin) navLogin.style.display = "none";
    if (navProfile) navProfile.style.display = "inline";
    if (navLogout) navLogout.style.display = "inline-block";
  } else {
    // Usuario não logado
    if (navLogin) navLogin.style.display = "inline";
    if (navProfile) navProfile.style.display = "none";
    if (navLogout) navLogout.style.display = "none";
  }
}

/**
 * Verificar se a página necessita de autenticação
 * Se não está logado, redirecionar para login
 *
 * Use isso em páginas que só usuários logados podem acessar:
 * - profile.html
 * - booking.html (após selecionar um serviço)
 */
function requireLogin() {
  if (!isLoggedIn()) {
    // Salvar página atual para redirecionar depois
    sessionStorage.setItem("redirectAfterLogin", window.location.pathname);

    // Redirecionar para login
    window.location.href = "login.html";
  }
}

/**
 * Gerenciador de logout
 */
async function logout() {
  // Limpar dados do localStorage
  localStorage.removeItem("token");
  localStorage.removeItem("user");

  // Mostrar mensagem (opcional)
  if (typeof showAlert === "function") {
    showAlert("Logout realizado com sucesso", "success");
  }

  // Redirecionar para home após 1 segundo
  setTimeout(() => {
    window.location.href = "index.html";
  }, 1000);
}

/**
 * Formulário - Função para validação básica de email
 */
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Formulário - Mostrar/esconder campo de senha com toggle
 */
function togglePasswordVisibility(inputId) {
  const input = document.getElementById(inputId);
  if (input.type === "password") {
    input.type = "text";
  } else {
    input.type = "password";
  }
}

/**
 * Executar atualização da navbar quando página carrega
 * (window.addEventListener é como "escutar" eventos)
 */
document.addEventListener("DOMContentLoaded", () => {
  updateNavbar();

  // Se tem botão de logout, adicionar evento
  const logoutBtn = document.getElementById("navLogout");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", logout);
  }

  // Redirecionar se estava esperando login
  const redirectUrl = sessionStorage.getItem("redirectAfterLogin");
  if (redirectUrl && isLoggedIn()) {
    sessionStorage.removeItem("redirectAfterLogin");
    // Redirecionar se necessário
  }
});
