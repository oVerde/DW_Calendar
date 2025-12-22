// Dark mode
function setupDarkMode() {
    const darkModeButton = document.querySelector('.dark-mode-button');
    const body = document.body;
    if (localStorage.getItem('darkMode') === 'enabled') {
        body.classList.add('dark-mode');
        darkModeButton.textContent = '☀️';
    }
    darkModeButton.addEventListener('click', () => {
        body.classList.toggle('dark-mode');
        if (body.classList.contains('dark-mode')) {
            darkModeButton.textContent = '☀️';
            localStorage.setItem('darkMode', 'enabled');
        } else {
            darkModeButton.textContent = '🌙';
            localStorage.setItem('darkMode', 'disabled');
        }
    });
}
