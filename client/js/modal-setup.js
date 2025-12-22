// Funções de modal de evento e setup
// Inclui openModalEvento, closeModalEvento, adicionarEvento, setupModalEvento

function onSubmitCreate(e) {
    e.preventDefault();
    const titulo = document.getElementById('evento-titulo').value;
    const color = document.getElementById('evento-color').value;
    const todoBtn = document.querySelector('.modal-type-btn[data-type="todo"]');
    const noteBtn = document.querySelector('.modal-type-btn[data-type="note"]');
    
    let desc = '';
    let isTodo = todoBtn && todoBtn.classList.contains('active');
    
    if (isTodo) {
        const descElem = document.getElementById('evento-desc');
        if (descElem) desc = descElem.value;
    } else {
        desc = document.getElementById('evento-desc').value;
    }

    if (window.modalSelectedDays && window.modalSelectedDays.length > 0) {
        window.modalSelectedDays.forEach(key => {
            adicionarEventoBackend(key, titulo, '', desc, color);
        });
    }
    
    closeModalEvento();
    document.getElementById('form-evento').reset();
    if (noteBtn) noteBtn.click();
}

window.modalSelectedDays = [];
let todoList = []; 

function openModalEvento(dia) {
    const modal = document.getElementById('modal-evento');
    const form = document.getElementById('form-evento');
    
    form.onsubmit = onSubmitCreate;

    const delBtn = document.getElementById('delete-event-btn');
    if (delBtn) delBtn.style.display = 'none';

    document.getElementById('evento-dia').value = dia;
    document.getElementById('evento-titulo').value = '';
    document.getElementById('evento-desc').value = '';
    document.getElementById('evento-color').value = '#222';
    document.querySelectorAll('.color-choice').forEach(el => el.classList.remove('selected'));
    document.querySelector('.color-choice[data-color="#222"]').classList.add('selected');
    modal.classList.add('active');
    
    if (dia) {
        const today = new Date();
        let year = today.getFullYear();
        let month = today.getMonth() + 1;
        if (window.semanaSelecionada && typeof dia === 'number') {
            year = semanaSelecionada.ano;
            month = semanaSelecionada.mes + 1;
        }
        window.modalSelectedDays = [`${year}-${month}-${dia}`];
    } else {
        window.modalSelectedDays = [];
    }
    if (typeof renderModalCalendar === 'function') renderModalCalendar();
}

function closeModalEvento() {
    const modal = document.getElementById('modal-evento');
    modal.classList.remove('active');
}

let renderModalCalendar;

function setupModalEvento() {
    fillMainWeekHeaders();
    document.getElementById('fechar-modal-evento').onclick = closeModalEvento;
    document.getElementById('modal-evento').onclick = function(e) {
        if (e.target === this) closeModalEvento();
    };

    document.querySelectorAll('.color-choice').forEach(el => {
        el.addEventListener('click', function() {
            document.querySelectorAll('.color-choice').forEach(c => c.classList.remove('selected'));
            this.classList.add('selected');
            document.getElementById('evento-color').value = this.dataset.color;
        });
    });

    const noteBtn = document.querySelector('.modal-type-btn[data-type="note"]');
    const todoBtn = document.querySelector('.modal-type-btn[data-type="todo"]');
    const descRow = document.querySelector('.modal-evento-desc-row');

    function renderTodoList() {
        descRow.innerHTML = '';
        const ul = document.createElement('ul');
        ul.className = 'todo-list';
        todoList.forEach((item, idx) => {
            const li = document.createElement('li');
            li.className = 'todo-item';
            const cb = document.createElement('input');
            cb.type = 'checkbox';
            cb.checked = item.checked;
            cb.onchange = () => { todoList[idx].checked = cb.checked; };
            const txt = document.createElement('input');
            txt.type = 'text';
            txt.value = item.text;
            txt.placeholder = 'Tarefa...';
            txt.oninput = () => { todoList[idx].text = txt.value; };
            const del = document.createElement('button');
            del.type = 'button';
            del.textContent = '✕';
            del.onclick = () => { todoList.splice(idx,1); renderTodoList(); };
            li.appendChild(cb);
            li.appendChild(txt);
            li.appendChild(del);
            ul.appendChild(li);
        });
        descRow.appendChild(ul);
        const addBtn = document.createElement('button');
        addBtn.type = 'button';
        addBtn.textContent = '+ Adicionar tarefa';
        addBtn.className = 'todo-add-btn';
        addBtn.onclick = () => { todoList.push({text:'',checked:false}); renderTodoList(); };
        descRow.appendChild(addBtn);
    }

    noteBtn.addEventListener('click', function() {
        noteBtn.classList.add('active');
        todoBtn.classList.remove('active');
        let textVal = '';
        if (todoList.length > 0) {
            textVal = todoList.map(t => (t.checked ? '☑ ' : '☐ ') + t.text).join('\n');
        }
        descRow.innerHTML = `<textarea id="evento-desc" name="desc" rows="4" placeholder="Descrição do evento" required class="styled-desc">${textVal}</textarea>`;
    });

    todoBtn.addEventListener('click', function() {
        todoBtn.classList.add('active');
        noteBtn.classList.remove('active');
        if (todoList.length === 0) {
            const currentDesc = document.getElementById('evento-desc') ? document.getElementById('evento-desc').value : '';
            if (currentDesc) {
                todoList = currentDesc.split('\n').map(line => {
                    let checked = line.includes('☑');
                    let text = line.replace(/[☑☐]/g, '').trim();
                    return { text, checked };
                });
            }
            if (todoList.length === 0) todoList.push({text:'',checked:false});
        }
        renderTodoList();
    });
    
    noteBtn.classList.add('active');
    todoBtn.classList.remove('active');
    descRow.innerHTML = '<textarea id="evento-desc" name="desc" rows="4" placeholder="Descrição do evento" required class="styled-desc"></textarea>';

    renderModalCalendar = function() {
        const container = document.getElementById('modal-evento-calendar');
        if (!container) return;
        container.innerHTML = '';
        if (!window.modalCalendarState) {
            const today = new Date();
            window.modalCalendarState = { month: today.getMonth(), year: today.getFullYear() };
        }
        let currentMonth = window.modalCalendarState.month;
        let currentYear = window.modalCalendarState.year;
        const monthNames = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
        const daysShort = ['D','S','T','Q','Q','S','S'];
        
        const header = document.createElement('div');
        header.className = 'modal-calendar-header';
        header.innerHTML = `
            <button class="modal-calendar-prev">&#8592;</button>
            <span class="modal-calendar-month">${monthNames[currentMonth]} ${currentYear}</span>
            <button class="modal-calendar-next">&#8594;</button>
        `;
        container.appendChild(header);

        const daysRow = document.createElement('div');
        daysRow.className = 'modal-calendar-days-row';
        daysShort.forEach((day, idx) => {
            const d = document.createElement('span');
            d.textContent = day;
            d.style.cursor = 'pointer';
            d.onclick = () => {
                const jsWeekDay = idx;
                const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
                let newSelected = [];
                for (let dd = 1; dd <= daysInMonth; dd++) {
                    const date = new Date(currentYear, currentMonth, dd);
                    if (date.getDay() === jsWeekDay) {
                        const key = `${currentYear}-${currentMonth+1}-${dd}`;
                        newSelected.push(key);
                    }
                }
                const allSelected = newSelected.every(k => window.modalSelectedDays.includes(k));
                if (allSelected) {
                    window.modalSelectedDays = window.modalSelectedDays.filter(k => !newSelected.includes(k));
                } else {
                    window.modalSelectedDays = Array.from(new Set([...window.modalSelectedDays, ...newSelected]));
                }
                renderModalCalendar();
            };
            daysRow.appendChild(d);
        });
        container.appendChild(daysRow);

        const firstDay = new Date(currentYear, currentMonth, 1);
        const lastDay = new Date(currentYear, currentMonth + 1, 0);
        const startDay = firstDay.getDay();
        const daysInMonth = lastDay.getDate();
        const grid = document.createElement('div');
        grid.className = 'modal-calendar-grid';
        for (let i = 0; i < startDay; i++) {
            const empty = document.createElement('span');
            empty.className = 'modal-calendar-empty';
            grid.appendChild(empty);
        }
        for (let d = 1; d <= daysInMonth; d++) {
            const dayBtn = document.createElement('button');
            dayBtn.className = 'modal-calendar-day';
            dayBtn.textContent = d;
            const key = `${currentYear}-${currentMonth+1}-${d}`;
            if (window.modalSelectedDays.includes(key)) {
                dayBtn.classList.add('modal-calendar-day-selected');
            }
            dayBtn.onclick = (e) => {
                e.preventDefault(); 
                if (window.modalSelectedDays.includes(key)) {
                    window.modalSelectedDays = window.modalSelectedDays.filter(k => k !== key);
                } else {
                    window.modalSelectedDays.push(key);
                }
                renderModalCalendar();
            };
            grid.appendChild(dayBtn);
        }
        container.appendChild(grid);

        header.querySelector('.modal-calendar-prev').onclick = (e) => {
            e.preventDefault();
            if (currentMonth === 0) { currentMonth = 11; currentYear--; } else { currentMonth--; }
            window.modalCalendarState.month = currentMonth;
            window.modalCalendarState.year = currentYear;
            renderModalCalendar();
        };
        header.querySelector('.modal-calendar-next').onclick = (e) => {
            e.preventDefault();
            if (currentMonth === 11) { currentMonth = 0; currentYear++; } else { currentMonth++; }
            window.modalCalendarState.month = currentMonth;
            window.modalCalendarState.year = currentYear;
            renderModalCalendar();
        };
    };

    document.getElementById('form-evento').onsubmit = onSubmitCreate;
}