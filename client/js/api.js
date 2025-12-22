const API_URL = '/api'; 

const CURRENT_USER_ID = "656c75736572496431323334"; 


async function fetchEventosSemana() {
    console.log("🔄 Fetching events from Server...");
    try {
        const res = await fetch(`${API_URL}/events?userId=${CURRENT_USER_ID}`);
        if (!res.ok) throw new Error('Erro ao buscar eventos');
        
        const events = await res.json();
        

        eventosSemana = {}; 

        let currentMonth, currentYear;
        if (semanaSelecionada) {
            currentMonth = semanaSelecionada.mes;
            currentYear = semanaSelecionada.ano;
        } else {
            const today = new Date();
            currentMonth = today.getMonth();
            currentYear = today.getFullYear();
        }

        events.forEach(ev => {
            const dateObj = new Date(ev.date);

            if (dateObj.getMonth() === currentMonth && dateObj.getFullYear() === currentYear) {
                const dia = dateObj.getDate(); 
                if (!eventosSemana[dia]) eventosSemana[dia] = [];
                
                eventosSemana[dia].push({
                    _id: ev._id, 
                    titulo: ev.title,
                    hora: ev.time,
                    desc: ev.description,
                    color: ev.color || '#222'
                });
            }
        });
        

        fillMainWeekHeaders();
        console.log("✅ Events loaded!");

    } catch (err) { console.error('Connection Error:', err); }
}

async function adicionarEventoBackend(dataIsoString, titulo, hora, desc, color) {
    const payload = {
        userId: CURRENT_USER_ID, 
        date: dataIsoString,
        title: titulo,
        time: hora || "00:00",
        description: desc,
        color: color,
        todos: [] 
    };

    try {
        const res = await fetch(`${API_URL}/events`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error('Erro ao salvar');
        await fetchEventosSemana(); 
    } catch (err) { console.error('Save Error:', err); }
}

async function deletarEventoBackend(eventoId) {
    try {
        const res = await fetch(`${API_URL}/events`, { 
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ eventId: eventoId }) 
        });
        if (!res.ok) throw new Error('Erro ao deletar');
        await fetchEventosSemana();
    } catch (err) { console.error('Delete Error:', err); }
}