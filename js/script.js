// Dark Mode Toggle
const darkModeButton = document.querySelector('.dark-mode-button');
const body = document.body;

// Verificar se existe preferência salva
if (localStorage.getItem('darkMode') === 'enabled') {
    body.classList.add('dark-mode');
    darkModeButton.textContent = '☀️';
}

darkModeButton.addEventListener('click', () => {
    body.classList.toggle('dark-mode');
    
    // Mudar o ícone
    if (body.classList.contains('dark-mode')) {
        darkModeButton.textContent = '☀️';
        localStorage.setItem('darkMode', 'enabled');
    } else {
        darkModeButton.textContent = '🌙';
        localStorage.setItem('darkMode', 'disabled');
    }
});

// Drag and Drop functionality
let draggedElement = null;

// Adicionar eventos a todos os cards
function setupDragAndDrop() {
    const cards = document.querySelectorAll('.card');
    const columns = document.querySelectorAll('.day-column');

    cards.forEach(card => {
        card.addEventListener('dragstart', (e) => {
            draggedElement = card;
            card.style.opacity = '0.5';
        });

        card.addEventListener('dragend', (e) => {
            card.style.opacity = '1';
        });
    });

    columns.forEach(column => {
        column.addEventListener('dragover', (e) => {
            e.preventDefault();
            column.style.backgroundColor = 'rgba(238, 117, 117, 0.1)';
        });

        column.addEventListener('dragleave', (e) => {
            column.style.backgroundColor = '';
        });

        column.addEventListener('drop', (e) => {
            e.preventDefault();
            column.style.backgroundColor = '';
            
            if (draggedElement) {
                const addEventBtn = column.querySelector('.add-event');
                if (addEventBtn) {
                    column.insertBefore(draggedElement, addEventBtn);
                }
            }
        });
    });
}

setupDragAndDrop();
