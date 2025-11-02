const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const todoList = document.getElementById('todo-list');
const pagination = document.getElementById('pagination');
const searchInput = document.getElementById('search-input');

const modalOverlay = document.getElementById('modal-overlay');
const cancelBtn = document.getElementById('cancel-btn');
const confirmBtn = document.getElementById('confirm-btn');
let taskToDelete = null;

let todos = JSON.parse(localStorage.getItem('todos')) || [];
let currentPage = 1;
const itemsPerPage = 5;

function saveTodos() {
  localStorage.setItem('todos', JSON.stringify(todos));
}

function renderTodos() {
  todoList.innerHTML = '';

  //  Filtro de búsqueda 
  const searchTerm = searchInput.value.toLowerCase();
  const filteredTodos = todos.filter(todo => todo.text.toLowerCase().includes(searchTerm));

  // Paginación
  const start = (currentPage - 1) * itemsPerPage;
  const end = start + itemsPerPage;
  const pageTodos = filteredTodos.slice(start, end);

  pageTodos.forEach((todo, idx) => {
    const li = document.createElement('li');
    li.className = 'todo-item' + (todo.completed ? ' completed' : '');

    const input = document.createElement('input');
    input.type = 'text';
    input.value = todo.text;
    input.className = 'todo-text';
    input.setAttribute('readonly', true);

    const actions = document.createElement('div');
    actions.className = 'todo-actions';

    const editBtn = document.createElement('button');
    editBtn.className = 'action-btn edit';
    editBtn.innerHTML = '✏️';

    const saveBtn = document.createElement('button');
    saveBtn.className = 'action-btn save';
    saveBtn.innerHTML = '💾';
    saveBtn.style.display = 'none';

    const completeBtn = document.createElement('button');
    completeBtn.className = 'action-btn complete';
    completeBtn.innerHTML = '✔️';

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'action-btn delete';
    deleteBtn.innerHTML = '🗑️';

    editBtn.onclick = () => {
      input.removeAttribute('readonly');
      input.focus();
      editBtn.style.display = 'none';
      saveBtn.style.display = 'inline-block';
    };

    saveBtn.onclick = () => {
      input.setAttribute('readonly', true);
      todos[todos.indexOf(todo)].text = input.value.trim();
      saveTodos();
      renderTodos();
    };

    completeBtn.onclick = () => {
      todo.completed = !todo.completed;
      saveTodos();
      renderTodos();
    };

    deleteBtn.onclick = () => {
      if (!todo.completed) {
        openModal('Primero completa la tarea antes de eliminarla.');
        return;
      }
      taskToDelete = todos.indexOf(todo);
      openModal('¿Estás seguro de eliminar esta tarea?');
    };

    actions.append(editBtn, saveBtn, completeBtn, deleteBtn);
    li.append(input, actions);
    todoList.appendChild(li);
  });

  renderPagination(filteredTodos.length);
}

function renderPagination(totalItems) {
  pagination.innerHTML = '';
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  if (totalPages <= 1) return; 
  for (let i = 1; i <= totalPages; i++) {
    const btn = document.createElement('button');
    btn.className = 'page-btn' + (i === currentPage ? ' active' : '');
    btn.textContent = i;
    btn.onclick = () => {
      currentPage = i;
      renderTodos();
    };
    pagination.appendChild(btn);
  }
}

todoForm.onsubmit = (e) => {
  e.preventDefault();
  const text = todoInput.value.trim();
  if (text) {
    todos.push({ text, completed: false });
    saveTodos();
    currentPage = Math.ceil(todos.length / itemsPerPage);
    renderTodos();
    todoInput.value = '';
  }
};

// MODAL
function openModal(message) {
  document.getElementById('modal-text').innerText = message;
  modalOverlay.style.display = 'flex';
}
function closeModal() {
  modalOverlay.style.display = 'none';
  taskToDelete = null;
}
cancelBtn.onclick = closeModal;
confirmBtn.onclick = () => {
  if (taskToDelete !== null) {
    todos.splice(taskToDelete, 1);
    saveTodos();
    renderTodos();
  }
  closeModal();
};

//  Buscar mientras escribes
searchInput.addEventListener('input', () => {
  currentPage = 1; 
  renderTodos();
});

// MODOS
const body = document.body;
const lightBtn = document.getElementById('light-mode');
const darkBtn = document.getElementById('dark-mode');
const neonBtn = document.getElementById('neon-mode');
const spidermanBtn = document.getElementById('spiderman-mode');

function setMode(mode) {
  body.classList.remove('dark-mode', 'neon-mode', 'spiderman-mode');
  if (mode === 'dark') body.classList.add('dark-mode');
  if (mode === 'neon') body.classList.add('neon-mode');
  if (mode === 'spiderman') body.classList.add('spiderman-mode');
  localStorage.setItem('color-mode', mode);
}

[lightBtn, darkBtn, neonBtn, spidermanBtn].forEach((btn) => {
  btn?.addEventListener('click', () => setMode(btn.id.replace('-mode', '')));
});

const savedMode = localStorage.getItem('color-mode');
if (savedMode) setMode(savedMode);

renderTodos();
