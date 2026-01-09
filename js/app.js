// Estado de la aplicación
const state = {
    tasks: [],
    currentFilter: 'all',
    editingTaskId: null
};

// Elementos del DOM
const elements = {
    taskForm: document.getElementById('task-form'),
    taskInput: document.getElementById('task-input'),
    tasksList: document.getElementById('tasks-list'),
    emptyMessage: document.getElementById('empty-message'),
    errorMessage: document.getElementById('error-message'),
    pendingCount: document.getElementById('pending-count'),
    totalCount: document.getElementById('total-count'),
    filterButtons: document.querySelectorAll('.filter-btn')
};

// Cargar tareas del localStorage al iniciar
function loadTasksFromStorage() {
    const savedTasks = localStorage.getItem('todo-tasks');
    if (savedTasks) {
        try {
            state.tasks = JSON.parse(savedTasks);
        } catch (error) {
            console.error('Error al cargar tareas:', error);
            state.tasks = [];
        }
    }
    updateUI();
}

// Guardar tareas en localStorage
function saveTasksToStorage() {
    localStorage.setItem('todo-tasks', JSON.stringify(state.tasks));
}

// Agregar nueva tarea
function addTask(text) {
    if (!text.trim()) {
        showError('Por favor, ingresa una tarea válida');
        return false;
    }
    
    const newTask = {
        id: Date.now().toString(),
        text: text.trim(),
        completed: false,
        createdAt: new Date().toISOString()
    };
    
    state.tasks.unshift(newTask);
    saveTasksToStorage();
    updateUI();
    elements.taskInput.value = '';
    hideError();
    
    return true;
}

// Marcar tarea como completada/pendiente
function toggleTaskCompletion(taskId) {
    const taskIndex = state.tasks.findIndex(task => task.id === taskId);
    if (taskIndex !== -1) {
        state.tasks[taskIndex].completed = !state.tasks[taskIndex].completed;
        saveTasksToStorage();
        updateUI();
    }
}

// Eliminar tarea
function deleteTask(taskId) {
    if (!confirm('¿Estás seguro de que quieres eliminar esta tarea?')) {
        return;
    }
    
    const taskIndex = state.tasks.findIndex(task => task.id === taskId);
    if (taskIndex !== -1) {
        state.tasks.splice(taskIndex, 1);
        saveTasksToStorage();
        updateUI();
    }
}

// Agregar nueva tarea
function addTask(text) {
    if (!text.trim()) {
        showError('Por favor, ingresa una tarea válida');
        return false;
    }
    
    const newTask = {
        id: Date.now().toString(),
        text: text.trim(),
        completed: false,
        createdAt: new Date().toISOString()
    };
    
    state.tasks.unshift(newTask);
    saveTasksToStorage();
    updateUI();
    elements.taskInput.value = '';
    hideError();
    
    return true;
}

// Marcar tarea como completada/pendiente
function toggleTaskCompletion(taskId) {
    const taskIndex = state.tasks.findIndex(task => task.id === taskId);
    if (taskIndex !== -1) {
        state.tasks[taskIndex].completed = !state.tasks[taskIndex].completed;
        saveTasksToStorage();
        updateUI();
    }
}

// Eliminar tarea
function deleteTask(taskId) {
    if (!confirm('¿Estás seguro de que quieres eliminar esta tarea?')) {
        return;
    }
    
    const taskIndex = state.tasks.findIndex(task => task.id === taskId);
    if (taskIndex !== -1) {
        state.tasks.splice(taskIndex, 1);
        saveTasksToStorage();
        updateUI();
    }
}

// Filtrar tareas según el filtro actual
function getFilteredTasks() {
    switch (state.currentFilter) {
        case 'completed':
            return state.tasks.filter(task => task.completed);
        case 'pending':
            return state.tasks.filter(task => !task.completed);
        default:
            return state.tasks;
    }
}

// Cambiar filtro
function changeFilter(filter) {
    state.currentFilter = filter;
    
    // Actualizar botones activos
    elements.filterButtons.forEach(btn => {
        if (btn.dataset.filter === filter) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
    
    updateUI();
}

// Actualizar toda la interfaz
function updateUI() {
    updateTasksList();
    updateStats();
    updateEmptyMessage();
}

// Actualizar lista de tareas
function updateTasksList() {
    const filteredTasks = getFilteredTasks();
    elements.tasksList.innerHTML = '';
    
    filteredTasks.forEach(task => {
        const taskElement = createTaskElement(task);
        elements.tasksList.appendChild(taskElement);
    });
}

// Crear elemento HTML para una tarea
function createTaskElement(task) {
    const li = document.createElement('li');
    li.className = `task-item fade-in ${task.completed ? 'completed' : ''}`;
    li.dataset.id = task.id;
    
    li.innerHTML = `
        <input 
            type="checkbox" 
            class="task-checkbox" 
            ${task.completed ? 'checked' : ''}
        >
        <span class="task-text">${escapeHTML(task.text)}</span>
        <div class="task-actions">
            <button class="btn-icon delete-btn" title="Eliminar tarea">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `;
    
    // Event listeners para esta tarea
    const checkbox = li.querySelector('.task-checkbox');
    const deleteBtn = li.querySelector('.delete-btn');
    
    checkbox.addEventListener('change', () => toggleTaskCompletion(task.id));
    deleteBtn.addEventListener('click', () => deleteTask(task.id));
    
    return li;
}

// Actualizar estadísticas
function updateStats() {
    const totalTasks = state.tasks.length;
    const pendingTasks = state.tasks.filter(task => !task.completed).length;
    
    elements.totalCount.textContent = totalTasks;
    elements.pendingCount.textContent = pendingTasks;
}

// Actualizar mensaje de lista vacía
function updateEmptyMessage() {
    const filteredTasks = getFilteredTasks();
    const hasTasks = filteredTasks.length > 0;
    
    elements.emptyMessage.style.display = hasTasks ? 'none' : 'block';
    elements.tasksList.style.display = hasTasks ? 'block' : 'none';
}

// Mostrar/ocultar mensajes de error
function showError(message) {
    elements.errorMessage.textContent = message;
    elements.taskInput.classList.add('error');
}

function hideError() {
    elements.errorMessage.textContent = '';
    elements.taskInput.classList.remove('error');
}

// Escapar HTML para prevenir XSS
function escapeHTML(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Configurar event listeners
function setupEventListeners() {
    // Formulario para agregar tareas
    elements.taskForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = elements.taskInput.value.trim();
        
        if (addTask(text)) {
            // Feedback visual
            elements.taskInput.focus();
        }
    });
    
    // Enter para agregar tarea
    elements.taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            elements.taskForm.dispatchEvent(new Event('submit'));
        }
    });
    
    // Validación en tiempo real
    elements.taskInput.addEventListener('input', () => {
        if (elements.taskInput.value.trim()) {
            hideError();
        }
    });
    
    // Filtros
    elements.filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            changeFilter(button.dataset.filter);
        });
    });
    
    // Limpiar error al hacer clic fuera
    document.addEventListener('click', (e) => {
        if (!elements.taskForm.contains(e.target)) {
            hideError();
        }
    });
}

// Inicializar la aplicación
function init() {
    loadTasksFromStorage();
    setupEventListeners();
    
    // Enfocar el input al cargar
    setTimeout(() => {
        elements.taskInput.focus();
    }, 100);
    
    console.log('✅ ToDo List App iniciada correctamente');
}

// Iniciar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', init);