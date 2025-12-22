// Inicialização principal

document.addEventListener('DOMContentLoaded', function() {
            // Popup de logout ao clicar em "ME"
            const meBtn = qs('.view-button.me');
            const logoutPopup = document.getElementById('logout-popup');
            const confirmLogoutBtn = document.getElementById('confirm-logout-btn');
            const cancelLogoutBtn = document.getElementById('cancel-logout-btn');
            if (meBtn && logoutPopup && confirmLogoutBtn && cancelLogoutBtn) {
                meBtn.addEventListener('click', function() {
                    logoutPopup.style.display = 'flex';
                });
                cancelLogoutBtn.addEventListener('click', function() {
                    logoutPopup.style.display = 'none';
                });
                logoutPopup.addEventListener('click', function(e) {
                    if (e.target === logoutPopup) logoutPopup.style.display = 'none';
                });
                confirmLogoutBtn.addEventListener('click', function() {
                    // Esconder app e mostrar login
                    const mainApp = qs('#main-app');
                    const loginOverlay = qs('#login-overlay');
                    if (mainApp) mainApp.style.display = 'none';
                    if (loginOverlay) loginOverlay.style.display = '';
                    logoutPopup.style.display = 'none';
                });
            }
        // Mostrar registo/login
        const mostrarRegisto = qs('#mostrar-registo');
        const mostrarLogin = qs('#mostrar-login');
        if (mostrarRegisto) {
            mostrarRegisto.addEventListener('click', function(e) {
                e.preventDefault();
                if (loginOverlay) loginOverlay.style.display = 'none';
                if (registoOverlay) registoOverlay.style.display = '';
            });
        }
        if (mostrarLogin) {
            mostrarLogin.addEventListener('click', function(e) {
                e.preventDefault();
                if (registoOverlay) registoOverlay.style.display = 'none';
                if (loginOverlay) loginOverlay.style.display = '';
            });
        }

        // Submissão do registo (simulação)
        const formRegisto = qs('#form-registo');
        if (formRegisto) {
            formRegisto.addEventListener('submit', function(e) {
                e.preventDefault();
                // Aqui poderias adicionar lógica real de registo
                if (registoOverlay) registoOverlay.style.display = 'none';
                if (loginOverlay) loginOverlay.style.display = '';
            });
        }
    const loginOverlay = qs('#login-overlay');
    const registoOverlay = qs('#registo-overlay');
    const mainApp = qs('#main-app');
    const btnUp = qs('.arrow-button.arrow-up');
    const btnDown = qs('.arrow-button.arrow-down');
    const formLogin = qs('#form-login');
    if (loginOverlay) loginOverlay.style.display = '';
    if (registoOverlay) registoOverlay.style.display = 'none';
    if (mainApp) mainApp.style.display = 'none';
    if (formLogin) {
        formLogin.addEventListener('submit', function(e) {
            e.preventDefault();
            if (loginOverlay) loginOverlay.style.display = 'none';
            if (mainApp) mainApp.style.display = '';
        });
    }
    if (btnUp) btnUp.addEventListener('click', () => navegarSemana(-7));
    if (btnDown) btnDown.addEventListener('click', () => navegarSemana(7));
    fillMainWeekHeaders();
    renderCalendarWidget('calendar-widget');
    setupModalEvento();
    setupSidebarCalendar();
    setupDarkMode();
    setupDragAndDrop();
});
