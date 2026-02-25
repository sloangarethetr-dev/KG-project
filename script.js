const STORAGE_KEY = 'todo_items_v1';

const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const prioritySelect = document.getElementById('todo-priority');
const list = document.getElementById('todo-list');
const emptyState = document.getElementById('empty-state');
const template = document.getElementById('todo-item-template');
const pendingCountEl = document.getElementById('pending-count');
const completedCountEl = document.getElementById('completed-count');
const clearCompletedBtn = document.getElementById('clear-completed');
const clearAllBtn = document.getElementById('clear-all');

let todos = loadTodos();

render();

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) return;

  todos.unshift({
    id: crypto.randomUUID(),
    text,
    priority: prioritySelect.value,
    completed: false,
  });

  persist();
  render();
  form.reset();
  prioritySelect.value = 'medium';
  input.focus();
});

clearCompletedBtn.addEventListener('click', () => {
  todos = todos.filter((todo) => !todo.completed);
  persist();
  render();
});

clearAllBtn.addEventListener('click', () => {
  if (todos.length === 0) return;

  const confirmed = window.confirm('确定要清空全部任务吗？此操作无法撤销。');
  if (!confirmed) return;

  todos = [];
  persist();
  render();
});

function render() {
  list.innerHTML = '';

  for (const todo of todos) {
    const item = template.content.firstElementChild.cloneNode(true);
    const checkbox = item.querySelector('.todo-item__checkbox');
    const text = item.querySelector('.todo-item__text');
    const priority = item.querySelector('.todo-item__priority');
    const editBtn = item.querySelector('.todo-item__edit');
    const deleteBtn = item.querySelector('.todo-item__delete');

    checkbox.checked = todo.completed;
    text.textContent = todo.text;

    const priorityClass = `priority-${todo.priority}`;
    item.classList.add(priorityClass);
    priority.classList.add(priorityClass);
    priority.textContent = getPriorityLabel(todo.priority);

    if (todo.completed) item.classList.add('completed');

    checkbox.addEventListener('change', () => {
      todo.completed = checkbox.checked;
      persist();
      render();
    });

    editBtn.addEventListener('click', () => {
      editTodo(todo.id);
    });

    deleteBtn.addEventListener('click', () => {
      todos = todos.filter((task) => task.id !== todo.id);
      persist();
      render();
    });

    list.appendChild(item);
  }

  updateCounters();
  emptyState.hidden = todos.length > 0;
  clearCompletedBtn.disabled = !todos.some((todo) => todo.completed);
  clearAllBtn.disabled = todos.length === 0;
}

function editTodo(todoId) {
  const target = todos.find((todo) => todo.id === todoId);
  if (!target) return;

  const nextText = window.prompt('编辑任务内容：', target.text);
  if (nextText === null) return;

  const cleaned = nextText.trim();
  if (!cleaned) {
    window.alert('任务内容不能为空。');
    return;
  }

  const nextPriority = window.prompt('设置优先级：high / medium / low', target.priority);
  if (nextPriority === null) return;

  const normalizedPriority = normalizePriority(nextPriority.trim().toLowerCase());
  if (!normalizedPriority) {
    window.alert('优先级无效，请输入 high、medium 或 low。');
    return;
  }

  target.text = cleaned;
  target.priority = normalizedPriority;
  persist();
  render();
}

function getPriorityLabel(priority) {
  if (priority === 'high') return '高';
  if (priority === 'low') return '低';
  return '中';
}

function normalizePriority(priority) {
  if (priority === 'high' || priority === 'medium' || priority === 'low') {
    return priority;
  }
  return null;
}

function updateCounters() {
  const completed = todos.filter((todo) => todo.completed).length;
  const pending = todos.length - completed;

  pendingCountEl.textContent = String(pending);
  completedCountEl.textContent = String(completed);
}

function loadTodos() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter((item) => item && typeof item.text === 'string')
      .map((item) => ({
        id: typeof item.id === 'string' ? item.id : crypto.randomUUID(),
        text: item.text,
        priority: normalizePriority(String(item.priority || 'medium')) || 'medium',
        completed: Boolean(item.completed),
      }));
  } catch {
    return [];
  }
}

function persist() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}
