const API_URL = '/api'; 

let currentUserId = null; 


async function loginBackend(email, password) {
    try {
        const res = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        
        const data = await res.json();
        
        if (!res.ok || !data.success) {
            throw new Error(data.message || 'Login failed');
        }


        currentUserId = data.userId;
        console.log("✅ Login Success! User ID:", currentUserId);
        return true;

    } catch (err) {
        console.error('Login Error:', err);
        alert('Erro no login: ' + err.message);
        return false;
    }
}

async function registerBackend(name, email, password) {
    try {
        const res = await fetch(`${API_URL}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password })
        });

        const data = await res.json();

        if (!res.ok || !data.success) {
            throw new Error(data.message || 'Registration failed');
        }


        currentUserId = data.userId;
        console.log("✅ Registration Success! User ID:", currentUserId);
        return true;

    } catch (err) {
        console.error('Register Error:', err);
        alert('Erro no registo: ' + err.message);
        return false;
    }
}


async function fetchEventosSemana() {
    if (!currentUserId) return; // Don't fetch if not logged in

    try {
        const res = await fetch(`${API_URL}/events?userId=${currentUserId}`);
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

    } catch (err) { console.error('Connection Error:', err); }
}

async function adicionarEventoBackend(dataIsoString, titulo, hora, desc, color) {
    if (!currentUserId) {
        alert("You must be logged in!");
        return;
    }

    const payload = {
        userId: currentUserId,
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
    if (!currentUserId) return;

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