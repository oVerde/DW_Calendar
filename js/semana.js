// Navegação de semana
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
