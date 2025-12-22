// =====================
// VARIÁVEIS GLOBAIS
// =====================
let eventosSemana = {};
let semanaSelecionada = null;

// =====================
// FUNÇÕES DE UTILIDADE
// =====================
function qs(sel, ctx=document) { return ctx.querySelector(sel); }
function qsa(sel, ctx=document) { return Array.from(ctx.querySelectorAll(sel)); }

// =====================
// INICIALIZAÇÃO PRINCIPAL
// =====================
document.addEventListener('DOMContentLoaded', function() {
    // Inicialização de elementos
    const loginOverlay = qs('#login-overlay');
    const registoOverlay = qs('#registo-overlay');
    const mainApp = qs('#main-app');
    const btnUp = qs('.arrow-button.arrow-up');
    const btnDown = qs('.arrow-button.arrow-down');
    const formLogin = qs('#form-login');

    // Estado inicial overlays
    if (loginOverlay) loginOverlay.style.display = '';
    if (registoOverlay) registoOverlay.style.display = 'none';
    if (mainApp) mainApp.style.display = 'none';

    // Login
    if (formLogin) {
        formLogin.addEventListener('submit', function(e) {
            e.preventDefault();
            if (loginOverlay) loginOverlay.style.display = 'none';
            if (mainApp) mainApp.style.display = '';
        });
    }

    // Navegação de semana
    if (btnUp) btnUp.addEventListener('click', () => navegarSemana(-7));
    if (btnDown) btnDown.addEventListener('click', () => navegarSemana(7));

    fillMainWeekHeaders();
    renderCalendarWidget('calendar-widget');
    setupModalEvento();
    setupSidebarCalendar();
    setupDarkMode();
    setupDragAndDrop();
});

// =====================
// NAVEGAÇÃO DE SEMANA
// =====================
function navegarSemana(deltaDias) {
    let ref;
    if (semanaSelecionada) {
        ref = new Date(semanaSelecionada.ano, semanaSelecionada.mes, semanaSelecionada.inicio);
    } else {
        const today = new Date();
        const currentDay = today.getDay();
        ref = new Date(today);
        ref.setDate(today.getDate() - currentDay);
    }
    ref.setDate(ref.getDate() + deltaDias);
    semanaSelecionada = {
        inicio: ref.getDate(),
        fim: ref.getDate() + 6,
        mes: ref.getMonth(),
        ano: ref.getFullYear()
    };
    window.selectedWeek = { start: semanaSelecionada.inicio, end: semanaSelecionada.fim };
    window.selectedDay = { day: semanaSelecionada.inicio, month: semanaSelecionada.mes, year: semanaSelecionada.ano };
    fillMainWeekHeaders();
    renderCalendarWidget('calendar-widget');
}

// =====================
// FUNÇÕES DE MODAL EVENTO
// =====================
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

// Adiciona evento ao objeto e atualiza UI
function adicionarEvento(dia, titulo, hora, desc, color) {
    if (!eventosSemana[dia]) eventosSemana[dia] = [];
    eventosSemana[dia].push({ titulo, hora, desc, color });
    fillMainWeekHeaders();
}

function setupModalEvento() {
    fillMainWeekHeaders();
    // Modal evento listeners
    document.getElementById('fechar-modal-evento').onclick = closeModalEvento;
    document.getElementById('modal-evento').onclick = function(e) {
        if (e.target === this) closeModalEvento();
    };
    // Color picker logic
    document.querySelectorAll('.color-choice').forEach(el => {
        el.addEventListener('click', function() {
            document.querySelectorAll('.color-choice').forEach(c => c.classList.remove('selected'));
            this.classList.add('selected');
            document.getElementById('evento-color').value = this.dataset.color;
        });
    });

    // Alternar entre Note e To Do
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
    // Inicializar como note
    noteBtn.classList.add('active');
    todoBtn.classList.remove('active');
    descRow.innerHTML = '<textarea id="evento-desc" name="desc" rows="4" placeholder="Descrição do evento" required class="styled-desc"></textarea>';

    // Form submit
    // Mini calendário para seleção de múltiplos dias no modal
    let modalSelectedDays = [];
    function renderModalCalendar() {
        const container = document.getElementById('modal-evento-calendar');
        if (!container) return;
        container.innerHTML = '';
        // Estado persistente de mês/ano do mini calendário
        if (!window.modalCalendarState) {
            const today = new Date();
            window.modalCalendarState = { month: today.getMonth(), year: today.getFullYear() };
        }
        let currentMonth = window.modalCalendarState.month;
        let currentYear = window.modalCalendarState.year;
        const monthNames = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
        // Mapear corretamente os índices dos dias da semana para o calendário JS (0=Domingo, 1=Segunda, ...)
        // O índice do cabeçalho deve ser igual ao retornado por getDay()
        const daysShort = ['D','S','T','Q','Q','S','S'];
        // Header
        const header = document.createElement('div');
        header.className = 'modal-calendar-header';
        header.innerHTML = `
            <button class="modal-calendar-prev">&#8592;</button>
            <span class="modal-calendar-month">${monthNames[currentMonth]} ${currentYear}</span>
            <button class="modal-calendar-next">&#8594;</button>
        `;
        container.appendChild(header);
        // Days of week
        const daysRow = document.createElement('div');
        daysRow.className = 'modal-calendar-days-row';
        // Corrigir o índice do cabeçalho para corresponder ao dia da semana JS (0=Dom, 1=Seg, ..., 6=Sáb)
        daysShort.forEach((day, idx) => {
            const d = document.createElement('span');
            d.textContent = day;
            d.style.cursor = 'pointer';
            d.onclick = () => {
                // O idx do cabeçalho é 0=Dom, 1=Seg, ..., 6=Sáb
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
                // Se todos já estavam selecionados, desseleciona; senão seleciona todos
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
        // Days grid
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
        // Navegação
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

    // Ao abrir o modal, resetar seleção de dias e renderizar calendário
    const oldOpenModalEvento = openModalEvento;
    openModalEvento = function(dia) {
        // Por padrão, só seleciona o dia passado (se houver)
        if (dia) {
            const today = new Date();
            let year = today.getFullYear();
            let month = today.getMonth() + 1;
            // Se semanaSelecionada existe e o dia está na semana, usar o mês/ano corretos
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
        // Por padrão, só adiciona ao(s) dia(s) explicitamente selecionado(s)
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

// =====================
// PREENCHEMENTO DO CALENDÁRIO
// =====================
function fillMainWeekHeaders() {
    const mainContent = document.querySelector('.main-content .calendar-grid');
    if (!mainContent) return;
    mainContent.innerHTML = '';
    // Calcular semana a exibir
    let weekStart, currentDay, weekMonth, weekYear;
    if (semanaSelecionada) {
        weekStart = new Date(semanaSelecionada.ano, semanaSelecionada.mes, semanaSelecionada.inicio);
        currentDay = 0;
        weekMonth = semanaSelecionada.mes;
        weekYear = semanaSelecionada.ano;
    } else {
        const today = new Date();
        currentDay = today.getDay();
        weekStart = new Date(today);
        weekStart.setDate(today.getDate() - currentDay);
        weekMonth = weekStart.getMonth();
        weekYear = weekStart.getFullYear();
    }

    // Atualizar o título do mês ao lado de "Week"
    const monthNames = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
    const weekTitle = document.getElementById('main-week-title');
    if (weekTitle) {
        // Se a semana começa e termina em meses diferentes, mostrar ambos
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 6);
        if (weekStart.getMonth() !== weekEnd.getMonth()) {
            weekTitle.textContent = `Week (${monthNames[weekStart.getMonth()]} / ${monthNames[weekEnd.getMonth()]})`;
        } else {
            weekTitle.textContent = `Week (${monthNames[weekStart.getMonth()]})`;
        }
    }
    // Dias da semana
    for (let i = 0; i < 7; i++) {
        const dayDate = new Date(weekStart);
        dayDate.setDate(weekStart.getDate() + i);
        const dayNum = dayDate.getDate();
        const dayCol = document.createElement('div');
        dayCol.className = 'day-column' + (i === 0 || i === 6 ? ' weekend' : '');
        const dayHeader = document.createElement('div');
        dayHeader.className = 'day-header' + (i === 0 || i === 6 ? ' weekend' : '');
        dayHeader.textContent = dayNum;
        dayCol.appendChild(dayHeader);
        // Adicionar eventos do dia
        const eventos = eventosSemana[dayNum] || [];
            eventos.forEach((ev, idxEv) => {
                const evDiv = document.createElement('div');
                let isTodo = ev.desc && (ev.desc.includes('☐') || ev.desc.includes('☑'));
                evDiv.className = 'time-cell card' + (isTodo ? ' todo' : '');
                let descHtml = '';
                if (isTodo) {
                    // Renderizar cada tarefa como item de lista vertical, checkboxes interativos
                    const tasks = ev.desc.split(/\n|<br\s*\/?/).map((line, idxTask) => {
                        const checked = line.trim().startsWith('☑');
                        const text = line.replace(/^☑ |^☐ /, '');
                        return `<li class=\"todo-event-li\"><label class=\"todo todo-event\"><input type=\"checkbox\" data-task-idx=\"${idxTask}\" ${checked ? 'checked' : ''}> <span>${text}</span></label></li>`;
                    }).join('');
                    descHtml = `<ul class=\"todo-list-event\">${tasks}</ul>`;
                } else {
                    descHtml = `<p>${ev.desc}</p>`;
                }
                    // Aplica cor ao texto de todos os elementos da célula
                    evDiv.style.background = '';
                    evDiv.style.color = ev.color || '#222';
                    // Define cor do tema
                    const themeColor = (ev.color && ev.color !== '#222') ? ev.color : 'var(--black, #222)';
                    evDiv.innerHTML = `
                        <div class=\"title\" style=\"color:${themeColor}\">${ev.titulo}</div>
                        <div class=\"event-hours\" style=\"color:${themeColor}\">${ev.hora ? ev.hora : ''}</div>
                        <div class=\"event-desc\" style=\"color:${themeColor}\">${descHtml}</div>
                    `;
                    // Customizar tasks To Do
                    if (isTodo) {
                        // Muda cor dos checkboxes e spans
                        setTimeout(() => {
                            const todoLabels = evDiv.querySelectorAll('.todo-event');
                            todoLabels.forEach(label => {
                                label.style.color = themeColor;
                                const cb = label.querySelector('input[type="checkbox"]');
                                if (cb) {
                                    cb.style.borderColor = themeColor;
                                    cb.style.setProperty('--highlight', themeColor);
                                }
                            });
                        }, 0);
                    }
                // Drag & Drop atributos
                evDiv.setAttribute('draggable', 'true');
                evDiv.dataset.day = dayNum;
                evDiv.dataset.idx = idxEv;
                evDiv.addEventListener('dragstart', function(e) {
                    e.dataTransfer.setData('text/plain', JSON.stringify({fromDay: dayNum, idx: idxEv}));
                    evDiv.classList.add('dragging');
                });
                evDiv.addEventListener('dragend', function(e) {
                    evDiv.classList.remove('dragging');
                });
                // Permitir drop entre cards para reordenar
                evDiv.addEventListener('dragover', function(e) {
                    e.preventDefault();
                    evDiv.classList.add('drag-over');
                });
                evDiv.addEventListener('dragleave', function(e) {
                    evDiv.classList.remove('drag-over');
                });
                evDiv.addEventListener('drop', function(e) {
                    e.preventDefault();
                    evDiv.classList.remove('drag-over');
                    try {
                        const data = JSON.parse(e.dataTransfer.getData('text/plain'));
                        if (data && typeof data.fromDay !== 'undefined' && typeof data.idx !== 'undefined') {
                            // Só permite reordenar se for o mesmo dia
                            if (data.fromDay == dayNum) {
                                if (data.idx !== idxEv) {
                                    const movedEvent = eventosSemana[dayNum][data.idx];
                                    eventosSemana[dayNum].splice(data.idx, 1);
                                    // Detectar se drop foi na metade superior ou inferior do card
                                    const rect = evDiv.getBoundingClientRect();
                                    const mouseY = e.clientY;
                                    const isTop = mouseY < (rect.top + rect.height / 2);
                                    let insertIdx = idxEv;
                                    if (!isTop) insertIdx++;
                                    eventosSemana[dayNum].splice(insertIdx, 0, movedEvent);
                                    fillMainWeekHeaders();
                                }
                            }
                        }
                    } catch (err) {}
                });
                // Adicionar listeners para check/uncheck nas tasks To Do
                if (isTodo) {
                    const checkboxes = evDiv.querySelectorAll('input[type=\"checkbox\"][data-task-idx]');
                    checkboxes.forEach(cb => {
                        cb.addEventListener('change', function() {
                            const idxTask = parseInt(cb.getAttribute('data-task-idx'));
                            // Atualizar o desc do evento
                            let lines = ev.desc.split(/\n|<br\s*\/?/);
                            lines[idxTask] = (cb.checked ? '☑ ' : '☐ ') + lines[idxTask].replace(/^☑ |^☐ /, '');
                            ev.desc = lines.join('\n');
                            fillMainWeekHeaders();
                        });
                    });
                }
                dayCol.appendChild(evDiv);
        });
        // Adicionar célula de evento
        const addEvent = document.createElement('div');
        addEvent.className = 'time-cell add-event';
        addEvent.textContent = '+';
        addEvent.style.cursor = 'pointer';
        addEvent.onclick = () => openModalEvento(dayNum);
        // Drag & Drop: permitir soltar eventos
        dayCol.addEventListener('dragover', function(e) {
            e.preventDefault();
            dayCol.classList.add('drag-over');
        });
        dayCol.addEventListener('dragleave', function(e) {
            dayCol.classList.remove('drag-over');
        });
        dayCol.addEventListener('drop', function(e) {
            e.preventDefault();
            dayCol.classList.remove('drag-over');
            try {
                const data = JSON.parse(e.dataTransfer.getData('text/plain'));
                if (data && typeof data.fromDay !== 'undefined' && typeof data.idx !== 'undefined') {
                    if (data.fromDay !== dayNum) {
                        // Mover evento entre dias
                        const movedEvent = eventosSemana[data.fromDay][data.idx];
                        eventosSemana[data.fromDay].splice(data.idx, 1);
                        if (!eventosSemana[dayNum]) eventosSemana[dayNum] = [];
                        // Verificar se o drop foi sobre algum card
                        let droppedOnCard = false;
                        for (let c = 0; c < dayCol.children.length; c++) {
                            const child = dayCol.children[c];
                            if (child.classList.contains('card')) {
                                const rect = child.getBoundingClientRect();
                                if (e.clientY >= rect.top && e.clientY <= rect.bottom) {
                                    // Drop sobre este card
                                    droppedOnCard = true;
                                    const isTop = e.clientY < (rect.top + rect.height / 2);
                                    let insertIdx = c - 1; // -1 porque header é o primeiro filho
                                    if (!isTop) insertIdx++;
                                    eventosSemana[dayNum].splice(insertIdx, 0, movedEvent);
                                    fillMainWeekHeaders();
                                    break;
                                }
                            }
                        }
                        if (!droppedOnCard) {
                            // Drop fora dos cards: inserir no topo ou final
                            const refRect = dayCol.getBoundingClientRect();
                            const mouseY = e.clientY;
                            const isTop = mouseY < (refRect.top + refRect.height / 2);
                            if (isTop) {
                                eventosSemana[dayNum].unshift(movedEvent);
                            } else {
                                eventosSemana[dayNum].push(movedEvent);
                            }
                            fillMainWeekHeaders();
                        }
                    }
                }
            } catch (err) {}
        });
        dayCol.appendChild(addEvent);
        mainContent.appendChild(dayCol);
    }
}

// =====================
// CALENDAR SIDEBAR & OVERLAY
// =====================
const calendarBtn = document.querySelector('.calendar-icon');
const calendarSidebar = document.getElementById('calendar-sidebar');
const calendarOverlay = document.getElementById('calendar-overlay');
const calendarClose = document.querySelector('.calendar-close');

function openCalendarSidebar() {
    calendarSidebar.classList.add('active');
    calendarOverlay.classList.add('active');
            calendarBtn.classList.add('active');
}
function closeCalendarSidebar() {
    calendarSidebar.classList.remove('active');
    calendarOverlay.classList.remove('active');
            calendarBtn.classList.remove('active');
}
        function toggleCalendarSidebar() {
            if (calendarSidebar.classList.contains('active')) {
                closeCalendarSidebar();
            } else {
                openCalendarSidebar();
            }
        }
if (calendarBtn && calendarSidebar && calendarOverlay) {
            calendarBtn.addEventListener('click', toggleCalendarSidebar);
    calendarOverlay.addEventListener('click', closeCalendarSidebar);
    if (calendarClose) calendarClose.addEventListener('click', closeCalendarSidebar);
}

// Calendar Widget Render
function renderCalendarWidget(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    const today = new Date();
    let currentMonth = today.getMonth();
    let currentYear = today.getFullYear();
    // Permitir sincronização global
    let selectedDay = window.selectedDay || null;
    let selectedWeek = window.selectedWeek || null;

    function isCurrentWeekSelected() {
        if (!semanaSelecionada) return true;
        const today = new Date();
        const currentMonth = today.getMonth();
        const currentYear = today.getFullYear();
        const dayOfWeek = today.getDay();
        const weekStartDay = today.getDate() - dayOfWeek;
        const weekEndDay = weekStartDay + 6;
        return (
            semanaSelecionada.mes === currentMonth &&
            semanaSelecionada.ano === currentYear &&
            semanaSelecionada.inicio === weekStartDay &&
            semanaSelecionada.fim === weekEndDay
        );
    }

    function render() {
                // Botão para voltar à semana atual
                let voltarBtn = document.getElementById('voltar-semana-atual-btn');
                if (!voltarBtn) {
                    voltarBtn = document.createElement('button');
                    voltarBtn.id = 'voltar-semana-atual-btn';
                    voltarBtn.textContent = 'Semana Atual';
                    voltarBtn.style.position = 'fixed';
                    voltarBtn.style.bottom = '32px';
                    voltarBtn.style.right = '32px';
                    voltarBtn.style.zIndex = '3000';
                    voltarBtn.style.background = 'var(--highlight, #ee7575)';
                    voltarBtn.style.color = '#fff';
                    voltarBtn.style.border = 'none';
                    voltarBtn.style.borderRadius = '18px';
                    voltarBtn.style.padding = '16px 28px';
                    voltarBtn.style.fontSize = '1.2rem';
                    voltarBtn.style.fontFamily = 'var(--font-titulo)';
                    voltarBtn.style.fontWeight = 'bold';
                    voltarBtn.style.boxShadow = '0 4px 16px #0002';
                    voltarBtn.style.cursor = 'pointer';
                    voltarBtn.style.display = 'none';
                    voltarBtn.onclick = () => {
                        semanaSelecionada = null;
                        render();
                        fillMainWeekHeaders();
                    };
                    document.body.appendChild(voltarBtn);
                }
                voltarBtn.style.display = isCurrentWeekSelected() ? 'none' : 'block';
        container.innerHTML = '';
        const monthNames = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
        const daysShort = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
        const firstDay = new Date(currentYear, currentMonth, 1);
        const lastDay = new Date(currentYear, currentMonth + 1, 0);
        const startDay = firstDay.getDay();
        const daysInMonth = lastDay.getDate();

        // Calcular semana atual
        const today = new Date();
        let weekStart = null, weekEnd = null;
        if (currentMonth === today.getMonth() && currentYear === today.getFullYear()) {
            const dayOfWeek = today.getDay();
            weekStart = today.getDate() - dayOfWeek;
            weekEnd = weekStart + 6;
        }

        // Header
        const header = document.createElement('div');
        header.className = 'calendar-widget-header';
        header.innerHTML = `
            <button class="calendar-widget-prev">&#8592;</button>
            <span class="calendar-widget-month">${monthNames[currentMonth]} ${currentYear}</span>
            <button class="calendar-widget-next">&#8594;</button>
        `;
        container.appendChild(header);

        // Days of week
        const daysRow = document.createElement('div');
        daysRow.className = 'calendar-widget-days-row';
        daysShort.forEach(day => {
            const d = document.createElement('span');
            d.textContent = day;
            daysRow.appendChild(d);
        });
        container.appendChild(daysRow);

        // Days grid
        const grid = document.createElement('div');
        grid.className = 'calendar-widget-grid';
        // Empty days before first
        for (let i = 0; i < startDay; i++) {
            const empty = document.createElement('span');
            empty.className = 'calendar-widget-empty';
            grid.appendChild(empty);
        }
        for (let d = 1; d <= daysInMonth; d++) {
            const dayBtn = document.createElement('button');
            dayBtn.className = 'calendar-widget-day';
            dayBtn.textContent = d;
            // Semana atual highlight
            let isCurrentWeek = false;
            if (weekStart !== null && d >= weekStart && d <= weekEnd) {
                dayBtn.classList.add('calendar-widget-week');
                isCurrentWeek = true;
            }
            // Semana selecionada highlight (apenas se a semana selecionada for do mês atual)
            if (
                selectedWeek &&
                semanaSelecionada &&
                semanaSelecionada.mes === currentMonth &&
                semanaSelecionada.ano === currentYear &&
                d >= selectedWeek.start && d <= selectedWeek.end
            ) {
                dayBtn.classList.add('calendar-widget-week-selected');
            }
            if (
                d === today.getDate() &&
                currentMonth === today.getMonth() &&
                currentYear === today.getFullYear()
            ) {
                dayBtn.classList.add('calendar-widget-today');
            }
            if (selectedDay && selectedDay.day === d && selectedDay.month === currentMonth && selectedDay.year === currentYear) {
                dayBtn.classList.add('calendar-widget-selected');
            }
            dayBtn.addEventListener('click', () => {
                selectedDay = { day: d, month: currentMonth, year: currentYear };
                // Calcular semana do dia selecionado
                const date = new Date(currentYear, currentMonth, d);
                const dayOfWeek = date.getDay();
                const weekStartDay = d - dayOfWeek;
                const weekEndDay = weekStartDay + 6;
                selectedWeek = { start: Math.max(1, weekStartDay), end: Math.min(daysInMonth, weekEndDay) };
                // Atualizar semanaSelecionada global
                semanaSelecionada = {
                    inicio: Math.max(1, weekStartDay),
                    fim: Math.min(daysInMonth, weekEndDay),
                    mes: currentMonth,
                    ano: currentYear
                };
                render();
                fillMainWeekHeaders();
            });
            grid.appendChild(dayBtn);
        }
        container.appendChild(grid);

        // Navigation
        header.querySelector('.calendar-widget-prev').onclick = () => {
            if (currentMonth === 0) {
                currentMonth = 11;
                currentYear--;
            } else {
                currentMonth--;
            }
            render();
        };
        header.querySelector('.calendar-widget-next').onclick = () => {
            if (currentMonth === 11) {
                currentMonth = 0;
                currentYear++;
            } else {
                currentMonth++;
            }
            render();
        };
    }
    render();
}

// =====================
// DARK MODE
// =====================
function setupDarkMode() {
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
}

// =====================
// DRAG AND DROP
// =====================
function setupDragAndDrop() {
    // Drag and Drop functionality
    let draggedElement = null;

    // Adicionar eventos a todos os cards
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

    // Configurar colunas para receber drag & drop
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

    // Inicializar cards existentes
    const existingCards = document.querySelectorAll('.card');
    setupCards(existingCards);
}

// Inicializar preenchimento do calendário
document.addEventListener('DOMContentLoaded', function() {
    fillMainWeekHeaders();
});

// =====================
// INTEGRAÇÃO COM BACKEND (API)
// =====================

// Exemplo: buscar eventos do backend
async function fetchEventosSemana() {
    try {
        const res = await fetch('/api/events');
        if (!res.ok) throw new Error('Erro ao buscar eventos');
        const eventos = await res.json();
        // Aqui você pode converter eventos do backend para o formato usado no frontend
        // eventosSemana = ...
        // fillMainWeekHeaders();
    } catch (err) {
        console.error('Erro ao buscar eventos:', err);
    }
}

// Exemplo: adicionar evento no backend
async function adicionarEventoBackend(evento) {
    try {
        const res = await fetch('/api/events', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(evento)
        });
        if (!res.ok) throw new Error('Erro ao adicionar evento');
        // Opcional: atualizar UI após sucesso
        // fetchEventosSemana();
    } catch (err) {
        console.error('Erro ao adicionar evento:', err);
    }
}

// Exemplo: deletar evento no backend
async function deletarEventoBackend(eventoId) {
    try {
        const res = await fetch(`/api/events/${eventoId}`, { method: 'DELETE' });
        if (!res.ok) throw new Error('Erro ao deletar evento');
        // fetchEventosSemana();
    } catch (err) {
        console.error('Erro ao deletar evento:', err);
    }
}
//# sourceMappingURL=script.js.map
