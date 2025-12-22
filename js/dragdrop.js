// Drag and Drop
function setupDragAndDrop() {
    let draggedElement = null;
    function setupCards(cards) {
        cards.forEach(card => {
            card.addEventListener('dragstart', (e) => {
                draggedElement = card;
                card.style.opacity = '0.5';
            });
            card.addEventListener('dragend', (e) => {
                card.style.opacity = '1';
            });
        });
    }
    const columns = document.querySelectorAll('.day-column');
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
    const existingCards = document.querySelectorAll('.card');
    setupCards(existingCards);
}
