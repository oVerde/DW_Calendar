document.addEventListener('DOMContentLoaded', function() {
    const loginOverlay = qs('#login-overlay');
    const registoOverlay = qs('#registo-overlay');
    const mainApp = qs('#main-app');
    const btnUp = qs('.arrow-button.arrow-up');
    const btnDown = qs('.arrow-button.arrow-down');
    
    const formLogin = qs('#form-login');
    const formRegisto = qs('#form-registo');
    const linkMostrarRegisto = qs('#mostrar-registo');
    const linkMostrarLogin = qs('#mostrar-login');

    if (loginOverlay) loginOverlay.style.display = 'flex'; 
    if (registoOverlay) registoOverlay.style.display = 'none';
    if (mainApp) mainApp.style.display = 'none';

    if (linkMostrarRegisto) {
        linkMostrarRegisto.addEventListener('click', (e) => {
            e.preventDefault();
            loginOverlay.style.display = 'none';
            registoOverlay.style.display = 'flex';
        });
    }

    if (linkMostrarLogin) {
        linkMostrarLogin.addEventListener('click', (e) => {
            e.preventDefault();
            registoOverlay.style.display = 'none';
            loginOverlay.style.display = 'flex';
        });
    }

    if (formLogin) {
        formLogin.addEventListener('submit', async function(e) {
            e.preventDefault();
            const email = document.getElementById('email-login').value;
            const pass = document.getElementById('senha-login').value;

            const success = await loginBackend(email, pass);
            
            if (success) {
                loginOverlay.style.display = 'none';
                mainApp.style.display = '';
                fetchEventosSemana();
            }
        });
    }

    if (formRegisto) {
        formRegisto.addEventListener('submit', async function(e) {
            e.preventDefault();
            const name = document.getElementById('nome-registo').value;
            const email = document.getElementById('email-registo').value;
            const pass = document.getElementById('senha-registo').value;

            const success = await registerBackend(name, email, pass);

            if (success) {
                registoOverlay.style.display = 'none';
                mainApp.style.display = '';
                fetchEventosSemana();
            }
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