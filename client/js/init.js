// Inicialização principal

document.addEventListener('DOMContentLoaded', function() {
    const loginOverlay = qs('#login-overlay');
    const registoOverlay = qs('#registo-overlay');
    const mainApp = qs('#main-app');
    const btnUp = qs('.arrow-button.arrow-up');
    const btnDown = qs('.arrow-button.arrow-down');
    const formLogin = qs('#form-login');

    // ====================================================
    // MODO DE TESTE: Pular Login
    // ====================================================
    if (loginOverlay) loginOverlay.style.display = 'none';
    if (registoOverlay) registoOverlay.style.display = 'none';
    if (mainApp) mainApp.style.display = '';

    if (formLogin) {
        formLogin.addEventListener('submit', function(e) {
            e.preventDefault();
            if (loginOverlay) loginOverlay.style.display = 'none';
            if (mainApp) mainApp.style.display = '';
        });
    }

    if (btnUp) btnUp.addEventListener('click', () => navegarSemana(-7));
    if (btnDown) btnDown.addEventListener('click', () => navegarSemana(7));

    // Inicialização dos Componentes
    fillMainWeekHeaders();
    renderCalendarWidget('calendar-widget');
    setupModalEvento();
    
    // REMOVIDO: setupSidebarCalendar(); (Essa função não existe e estava travando o script)
    
    setupDarkMode();
    setupDragAndDrop();

    // ====================================================
    // CARREGAR DADOS DO SERVIDOR
    // ====================================================
    console.log("Iniciando carga de eventos...");
    if (typeof fetchEventosSemana === 'function') {
        fetchEventosSemana();
    } else {
        console.error("ERRO: fetchEventosSemana não encontrada.");
    }
});