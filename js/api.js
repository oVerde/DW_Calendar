async function fetchEventosSemana() {
    try {
        const res = await fetch('/api/events');
        if (!res.ok) throw new Error('Erro ao buscar eventos');
        const eventos = await res.json();
    } catch (err) {
        console.error('Erro ao buscar eventos:', err);
    }
}
async function adicionarEventoBackend(evento) {
    try {
        const res = await fetch('/api/events', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(evento)
        });
        if (!res.ok) throw new Error('Erro ao adicionar evento');
    } catch (err) {
        console.error('Erro ao adicionar evento:', err);
    }
}
async function deletarEventoBackend(eventoId) {
    try {
        const res = await fetch(`/api/events/${eventoId}`, { method: 'DELETE' });
        if (!res.ok) throw new Error('Erro ao deletar evento');
    } catch (err) {
        console.error('Erro ao deletar evento:', err);
    }
}
