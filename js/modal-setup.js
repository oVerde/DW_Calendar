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
    let todoList = [];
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
        descRow.innerHTML = '<textarea id="evento-desc" name="desc" rows="4" placeholder="Descrição do evento" required class="styled-desc"></textarea>';
    });
    todoBtn.addEventListener('click', function() {
        todoBtn.classList.add('active');
        noteBtn.classList.remove('active');
        if (todoList.length === 0) todoList.push({text:'',checked:false});
        renderTodoList();
    });
    noteBtn.classList.add('active');
    todoBtn.classList.remove('active');
    descRow.innerHTML = '<textarea id="evento-desc" name="desc" rows="4" placeholder="Descrição do evento" required class="styled-desc"></textarea>';
    let modalSelectedDays = [];
    function renderModalCalendar() {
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
                const firstDay = new Date(currentYear, currentMonth, 1);
                const lastDay = new Date(currentYear, currentMonth + 1, 0);
                const daysInMonth = lastDay.getDate();
                let newSelected = [];
                for (let dd = 1; dd <= daysInMonth; dd++) {
                    const date = new Date(currentYear, currentMonth, dd);
                    if (date.getDay() === jsWeekDay) {
                        const key = `${currentYear}-${currentMonth+1}-${dd}`;
                        newSelected.push(key);
                    }
                }
                const allSelected = newSelected.every(k => modalSelectedDays.includes(k));
                if (allSelected) {
                    modalSelectedDays = modalSelectedDays.filter(k => !newSelected.includes(k));
                } else {
                    modalSelectedDays = Array.from(new Set([...modalSelectedDays, ...newSelected]));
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
            if (modalSelectedDays.includes(key)) {
                dayBtn.classList.add('modal-calendar-day-selected');
            }
            dayBtn.onclick = () => {
                if (modalSelectedDays.includes(key)) {
                    modalSelectedDays = modalSelectedDays.filter(k => k !== key);
                } else {
                    modalSelectedDays.push(key);
                }
                renderModalCalendar();
            };
            grid.appendChild(dayBtn);
        }
        container.appendChild(grid);
        header.querySelector('.modal-calendar-prev').onclick = () => {
            if (currentMonth === 0) {
                currentMonth = 11;
                currentYear--;
            } else {
                currentMonth--;
            }
            window.modalCalendarState.month = currentMonth;
            window.modalCalendarState.year = currentYear;
            renderModalCalendar();
        };
        header.querySelector('.modal-calendar-next').onclick = () => {
            if (currentMonth === 11) {
                currentMonth = 0;
                currentYear++;
            } else {
                currentMonth++;
            }
            window.modalCalendarState.month = currentMonth;
            window.modalCalendarState.year = currentYear;
            renderModalCalendar();
        };
    }
    const oldOpenModalEvento = openModalEvento;
    openModalEvento = function(dia) {
        if (dia) {
            const today = new Date();
            let year = today.getFullYear();
            let month = today.getMonth() + 1;
            if (window.semanaSelecionada && typeof dia === 'number') {
                year = semanaSelecionada.ano;
                month = semanaSelecionada.mes + 1;
            }
            modalSelectedDays = [`${year}-${month}-${dia}`];
        } else {
            modalSelectedDays = [];
        }
        oldOpenModalEvento(dia);
        renderModalCalendar();
    };
    document.getElementById('form-evento').onsubmit = function(e) {
        e.preventDefault();
        const titulo = document.getElementById('evento-titulo').value;
        const color = document.getElementById('evento-color').value;
        let desc = '';
        let isTodo = todoBtn.classList.contains('active');
        if (isTodo) {
            desc = todoList.map(item => (item.checked ? '☑ ' : '☐ ') + item.text).join('\n');
        } else {
            desc = document.getElementById('evento-desc').value;
        }
        if (modalSelectedDays.length > 0) {
            modalSelectedDays.forEach(key => {
                const [year, month, day] = key.split('-').map(Number);
                const dateKey = `${year}-${month}-${day}`;
                if (!window.eventosPorData) window.eventosPorData = {};
                if (!window.eventosPorData[dateKey]) window.eventosPorData[dateKey] = [];
                const exists = window.eventosPorData[dateKey].some(ev => ev.titulo === titulo && ev.desc === desc && ev.color === color);
                if (!exists) {
                    window.eventosPorData[dateKey].push({ titulo, desc, color });
                    adicionarEvento(day, titulo, '', desc, color);
                }
            });
        }
        closeModalEvento();
        this.reset();
        noteBtn.click();
        todoList = [];
    };
}
