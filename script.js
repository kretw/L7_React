let todos = [
    { id: 1, desc: "Выполнить ЛР7", status: "active", deadline: "18.02.2025" },
    { id: 2, desc: "Сдать курсач по БД", status: "done", deadline: "27.02.2026" },
    { id: 3, desc: "Найти работу", status: "done", deadline: "27.02.2026" }
];

let currentFilter = 'all';

const todoBody = document.getElementById('todo-body');
const overlay = document.getElementById('overlay');

function render() {
    todoBody.innerHTML = '';
    
    const filtered = todos.filter(todo => {
        if (currentFilter === 'active') return todo.status === 'active';
        if (currentFilter === 'completed') return todo.status === 'done' || todo.status === 'canceled';
        return true;
    });

    filtered.forEach(todo => {
        const tr = document.createElement('tr');
        
        const tdDesc = document.createElement('td');
        tdDesc.innerText = todo.desc;
        tdDesc.onclick = () => editCell(tdDesc, todo.id, 'desc');
        
        const tdStatus = document.createElement('td');
        const select = document.createElement('select');
        select.className = `status-select status-${todo.status}`;
        select.innerHTML = `
            <option value="active" ${todo.status === 'active' ? 'selected' : ''}>Активная задача</option>
            <option value="done" ${todo.status === 'done' ? 'selected' : ''}>Задача выполнена</option>
            <option value="canceled" ${todo.status === 'canceled' ? 'selected' : ''}>Задача отменена</option>
        `;
        select.onchange = (e) => updateTask(todo.id, 'status', e.target.value);
        tdStatus.appendChild(select);

        const tdDate = document.createElement('td');
        tdDate.innerText = todo.deadline;
        if(todo.status === 'active' && todo.deadline.includes('2025')) tdDate.className = 'deadline-expired';
        tdDate.onclick = () => editCell(tdDate, todo.id, 'deadline');

        const tdDel = document.createElement('td');
        tdDel.style.border = "none";
        tdDel.innerHTML = `<span class="delete-icon" onclick="deleteTask(${todo.id})">🗑️</span>`;

        tr.append(tdDesc, tdStatus, tdDate, tdDel);
        todoBody.appendChild(tr);
    });
}

function editCell(cell, id, field) {
    const originalValue = cell.innerText;
    cell.innerHTML = `<input type="text" value="${originalValue}" style="width:90%">`;
    const input = cell.querySelector('input');
    input.focus();

    input.onblur = () => {
        const newVal = input.value.trim();
        if (newVal) {
            updateTask(id, field, newVal);
        } else {
            cell.innerText = originalValue; 
        }
    };
}

function updateTask(id, field, value) {
    const task = todos.find(t => t.id === id);
    if (task) task[field] = value;
    render();
}

function deleteTask(id) {
    todos = todos.filter(t => t.id !== id);
    render();
}

document.getElementById('openPopup').onclick = () => overlay.style.display = 'flex';
document.getElementById('closePopup').onclick = () => overlay.style.display = 'none';

document.getElementById('createTask').onclick = () => {
    const desc = document.getElementById('taskDesc').value;
    const status = document.getElementById('taskStatus').value;
    const date = document.getElementById('taskDeadline').value;

    if (!desc || !date) {
        alert("Пожалуйста, заполните все поля!");
        return;
    }

    todos.push({
        id: Date.now(),
        desc,
        status,
        deadline: date.split('-').reverse().join('.')
    });
    
    overlay.style.display = 'none';
    render();
};

document.querySelectorAll('.nav-link').forEach(link => {
    link.onclick = (e) => {
        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
        e.target.classList.add('active');
        currentFilter = e.target.dataset.filter;
        render();
    };
});

render();