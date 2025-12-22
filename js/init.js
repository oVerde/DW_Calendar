// Inicialização principal

document.addEventListener('DOMContentLoaded', function() {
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
