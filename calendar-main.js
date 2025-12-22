// Preenchimento do calendário principal
function fillMainWeekHeaders() {
    const mainContent = document.querySelector('.main-content .calendar-grid');
    if (!mainContent) return;
    mainContent.innerHTML = '';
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
    const monthNames = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
    const weekTitle = document.getElementById('main-week-title');
    if (weekTitle) {
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 6);
        if (weekStart.getMonth() !== weekEnd.getMonth()) {
            weekTitle.textContent = `Week (${monthNames[weekStart.getMonth()]} / ${monthNames[weekEnd.getMonth()]})`;
        } else {
            weekTitle.textContent = `Week (${monthNames[weekStart.getMonth()]})`;
        }
    }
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
        const eventos = eventosSemana[dayNum] || [];
        eventos.forEach((ev, idxEv) => {
            let isTodo = ev.desc && (ev.desc.includes('☐') || ev.desc.includes('☑'));
            const evDiv = document.createElement('div');
            evDiv.className = 'time-cell card' + (isTodo ? ' todo' : '');
            let descHtml = '';
            if (isTodo) {
                const tasks = ev.desc.split(/\n|<br\s*\/?/).map((line, idxTask) => {
                    const checked = line.trim().startsWith('☑');
                    const text = line.replace(/^☑ |^☐ /, '');
                    return `<li class=\"todo-event-li\"><label class=\"todo todo-event\"><input type=\"checkbox\" data-task-idx=\"${idxTask}\" ${checked ? 'checked' : ''}> <span>${text}</span></label></li>`;
                }).join('');
                descHtml = `<ul class=\"todo-list-event\">${tasks}</ul>`;
            } else {
                descHtml = `<p>${ev.desc}</p>`;
            }
            evDiv.style.background = '';
            evDiv.style.color = ev.color || '#222';
            const themeColor = (ev.color && ev.color !== '#222') ? ev.color : 'var(--black, #222)';
            evDiv.innerHTML = `
                <div class=\"title\" style=\"color:${themeColor}\">${ev.titulo}</div>
                <div class=\"event-hours\" style=\"color:${themeColor}\">${ev.hora ? ev.hora : ''}</div>
                <div class=\"event-desc\" style=\"color:${themeColor}\">${descHtml}</div>
            `;

            // Clique para editar/remover evento
            evDiv.addEventListener('click', function(e) {
                e.stopPropagation();
                const modal = document.getElementById('modal-evento');
                document.getElementById('evento-dia').value = dayNum;
                document.getElementById('evento-titulo').value = ev.titulo;
                document.getElementById('evento-desc').value = ev.desc;
                document.getElementById('evento-color').value = ev.color || '#222';
                document.querySelectorAll('.color-choice').forEach(el => el.classList.remove('selected'));
                const colorEl = document.querySelector('.color-choice[data-color="' + (ev.color || '#222') + '"]');
                if (colorEl) colorEl.classList.add('selected');
                modal.classList.add('active');

                // Botão de eliminar evento
                let delBtn = document.getElementById('delete-event-btn');
                if (!delBtn) {
                    delBtn = document.createElement('button');
                    delBtn.id = 'delete-event-btn';
                    delBtn.textContent = 'Eliminar';
                    delBtn.type = 'button';
                    delBtn.className = 'modal-evento-delete styled-title';
                    delBtn.onclick = function() {
                        if (confirm('Eliminar este evento?')) {
                            eventosSemana[dayNum].splice(idxEv, 1);
                            closeModalEvento();
                            fillMainWeekHeaders();
                        }
                    };
                    const modalContent = document.getElementById('modal-evento').querySelector('.modal-content');
                    modalContent.appendChild(delBtn);
                } else {
                    delBtn.onclick = function() {
                        if (confirm('Eliminar este evento?')) {
                            eventosSemana[dayNum].splice(idxEv, 1);
                            closeModalEvento();
                            fillMainWeekHeaders();
                        }
                    };
                    delBtn.style.display = 'inline-block';
                }

                // Submeter para editar evento
                const form = document.getElementById('form-evento');
                if (form) {
                    form.onsubmit = function(evSubmit) {
                        evSubmit.preventDefault();
                        const novoTitulo = document.getElementById('evento-titulo').value;
                        const novaDesc = document.getElementById('evento-desc').value;
                        const novaCor = document.getElementById('evento-color').value;
                        eventosSemana[dayNum][idxEv].titulo = novoTitulo;
                        eventosSemana[dayNum][idxEv].desc = novaDesc;
                        eventosSemana[dayNum][idxEv].color = novaCor;
                        closeModalEvento();
                        fillMainWeekHeaders();
                        // Esconder botão eliminar
                        if (delBtn) delBtn.style.display = 'none';
                        // Restaurar submit padrão
                        form.onsubmit = null;
                        return false;
                    };
                }
            });
            if (isTodo) {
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
                        if (data.fromDay == dayNum) {
                            if (data.idx !== idxEv) {
                                const movedEvent = eventosSemana[dayNum][data.idx];
                                eventosSemana[dayNum].splice(data.idx, 1);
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
            if (isTodo) {
                const checkboxes = evDiv.querySelectorAll('input[type="checkbox"][data-task-idx]');
                checkboxes.forEach(cb => {
                    cb.addEventListener('change', function() {
                        const idxTask = parseInt(cb.getAttribute('data-task-idx'));
                        let lines = ev.desc.split(/\n|<br\s*\/?/);
                        lines[idxTask] = (cb.checked ? '☑ ' : '☐ ') + lines[idxTask].replace(/^☑ |^☐ /, '');
                        ev.desc = lines.join('\n');
                        fillMainWeekHeaders();
                    });
                });
            }
            dayCol.appendChild(evDiv);
        });
        const addEvent = document.createElement('div');
        addEvent.className = 'time-cell add-event';
        addEvent.textContent = '+';
        addEvent.style.cursor = 'pointer';
        addEvent.onclick = () => openModalEvento(dayNum);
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
                        const movedEvent = eventosSemana[data.fromDay][data.idx];
                        eventosSemana[data.fromDay].splice(data.idx, 1);
                        if (!eventosSemana[dayNum]) eventosSemana[dayNum] = [];
                        let droppedOnCard = false;
                        for (let c = 0; c < dayCol.children.length; c++) {
                            const child = dayCol.children[c];
                            if (child.classList.contains('card')) {
                                const rect = child.getBoundingClientRect();
                                if (e.clientY >= rect.top && e.clientY <= rect.bottom) {
                                    droppedOnCard = true;
                                    const isTop = e.clientY < (rect.top + rect.height / 2);
                                    let insertIdx = c - 1;
                                    if (!isTop) insertIdx++;
                                    eventosSemana[dayNum].splice(insertIdx, 0, movedEvent);
                                    fillMainWeekHeaders();
                                    break;
                                }
                            }
                        }
                        if (!droppedOnCard) {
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
