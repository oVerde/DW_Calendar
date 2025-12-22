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
function renderCalendarWidget(containerId) {
	const container = document.getElementById(containerId);
	if (!container) return;
	const today = new Date();
	let currentMonth = today.getMonth();
	let currentYear = today.getFullYear();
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
		const today = new Date();
		let weekStart = null, weekEnd = null;
		if (currentMonth === today.getMonth() && currentYear === today.getFullYear()) {
			const dayOfWeek = today.getDay();
			weekStart = today.getDate() - dayOfWeek;
			weekEnd = weekStart + 6;
		}
		const header = document.createElement('div');
		header.className = 'calendar-widget-header';
		header.innerHTML = `
			<button class="calendar-widget-prev">&#8592;</button>
			<span class="calendar-widget-month">${monthNames[currentMonth]} ${currentYear}</span>
			<button class="calendar-widget-next">&#8594;</button>
		`;
		container.appendChild(header);
		const daysRow = document.createElement('div');
		daysRow.className = 'calendar-widget-days-row';
		daysShort.forEach(day => {
			const d = document.createElement('span');
			d.textContent = day;
			daysRow.appendChild(d);
		});
		container.appendChild(daysRow);
		const grid = document.createElement('div');
		grid.className = 'calendar-widget-grid';
		for (let i = 0; i < startDay; i++) {
			const empty = document.createElement('span');
			empty.className = 'calendar-widget-empty';
			grid.appendChild(empty);
		}
		for (let d = 1; d <= daysInMonth; d++) {
			const dayBtn = document.createElement('button');
			dayBtn.className = 'calendar-widget-day';
			dayBtn.textContent = d;
			let isCurrentWeek = false;
			if (weekStart !== null && d >= weekStart && d <= weekEnd) {
				dayBtn.classList.add('calendar-widget-week');
				isCurrentWeek = true;
			}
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
				const date = new Date(currentYear, currentMonth, d);
				const dayOfWeek = date.getDay();
				const weekStartDay = d - dayOfWeek;
				const weekEndDay = weekStartDay + 6;
				selectedWeek = { start: Math.max(1, weekStartDay), end: Math.min(daysInMonth, weekEndDay) };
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
