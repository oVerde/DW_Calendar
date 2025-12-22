// Funções de modal de evento e setup
// Inclui openModalEvento, closeModalEvento, adicionarEvento, setupModalEvento

function openModalEvento(dia) {
    const modal = document.getElementById('modal-evento');
    document.getElementById('evento-dia').value = dia;
    document.getElementById('evento-titulo').value = '';
    document.getElementById('evento-desc').value = '';
    document.getElementById('evento-color').value = '#222';
    document.querySelectorAll('.color-choice').forEach(el => el.classList.remove('selected'));
    document.querySelector('.color-choice[data-color="#222"]').classList.add('selected');
    modal.classList.add('active');
}
function closeModalEvento() {
    const modal = document.getElementById('modal-evento');
    modal.classList.remove('active');
}
function adicionarEvento(dia, titulo, hora, desc, color) {
    if (!eventosSemana[dia]) eventosSemana[dia] = [];
    eventosSemana[dia].push({ titulo, hora, desc, color });
    fillMainWeekHeaders();
}
// setupModalEvento() função completa copiada do script.js
// ...
