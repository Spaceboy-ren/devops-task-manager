const taskList = document.querySelector('#task-list');
const form = document.querySelector('#task-form');
const titleInput = document.querySelector('#task-title');
const descriptionInput = document.querySelector('#task-description');
const toast = document.querySelector('#toast');
const connectionLabel = document.querySelector('#connection-label');

let tasks = [];
let filter = 'all';
let toastTimer;

document.querySelector('#today-date').textContent = new Intl.DateTimeFormat('en', {
  weekday: 'short', month: 'short', day: 'numeric',
}).format(new Date()).toUpperCase();

async function request(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers },
  });
  if (!response.ok) {
    const result = await response.json().catch(() => ({}));
    throw new Error(result.error || `Request failed (${response.status})`);
  }
  return response.status === 204 ? null : response.json();
}

function showToast(message, isError = false) {
  window.clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.toggle('error', isError);
  toast.classList.add('visible');
  toastTimer = window.setTimeout(() => toast.classList.remove('visible'), 2600);
}

function render() {
  const completed = tasks.filter((task) => task.completed).length;
  const open = tasks.length - completed;
  const percent = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;
  document.querySelector('#progress-percent').textContent = percent;
  document.querySelector('#progress-fill').style.width = `${percent}%`;
  document.querySelector('#progress-count').textContent = `${completed} of ${tasks.length}`;
  document.querySelector('#total-count').textContent = String(tasks.length).padStart(2, '0');
  document.querySelector('#done-count').textContent = String(completed).padStart(2, '0');
  document.querySelector('#left-count').textContent = String(open).padStart(2, '0');
  document.querySelector('#all-tab-count').textContent = tasks.length;
  document.querySelector('#open-tab-count').textContent = open;
  document.querySelector('#done-tab-count').textContent = completed;
  document.querySelector('#footer-count').textContent = `${tasks.length} ${tasks.length === 1 ? 'TASK' : 'TASKS'}`;

  const visibleTasks = tasks.filter((task) => filter === 'all' || (filter === 'done' ? task.completed : !task.completed));
  taskList.replaceChildren();
  if (!visibleTasks.length) {
    const empty = document.createElement('div');
    empty.className = 'empty-state';
    const icon = document.createElement('span');
    icon.className = 'empty-emoji';
    icon.textContent = filter === 'done' ? '✳' : filter === 'open' ? '☻' : '↗';
    const message = document.createElement('p');
    message.textContent = tasks.length ? (filter === 'done' ? 'Nothing checked off yet. Be the first!' : 'You’re all caught up. Nice work!') : 'It’s a blank page. Add your first task up top.';
    empty.append(icon, message);
    taskList.append(empty);
    return;
  }

  for (const task of visibleTasks) {
    const row = document.createElement('article');
    row.className = `task-row${task.completed ? ' is-done' : ''}`;

    const toggle = document.createElement('input');
    toggle.className = 'task-toggle';
    toggle.type = 'checkbox';
    toggle.checked = task.completed;
    toggle.setAttribute('aria-label', `${task.completed ? 'Mark as to do' : 'Complete'}: ${task.title}`);
    toggle.addEventListener('change', () => updateTask(task.id, { completed: toggle.checked }));

    const content = document.createElement('div');
    content.className = 'task-content';
    const title = document.createElement('div');
    title.className = 'task-title';
    title.textContent = task.title;
    content.append(title);
    if (task.description) {
      const description = document.createElement('p');
      description.className = 'task-description';
      description.textContent = task.description;
      content.append(description);
    }
    if (task.created_at) {
      const date = new Date(task.created_at);
      if (!Number.isNaN(date.valueOf())) {
        const meta = document.createElement('div');
        meta.className = 'task-meta';
        meta.textContent = `ADDED ${new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' }).format(date).toUpperCase()}`;
        content.append(meta);
      }
    }

    const remove = document.createElement('button');
    remove.className = 'delete-task';
    remove.type = 'button';
    remove.textContent = '×';
    remove.setAttribute('aria-label', `Delete ${task.title}`);
    remove.addEventListener('click', () => deleteTask(task.id));
    row.append(toggle, content, remove);
    taskList.append(row);
  }
}

async function loadTasks() {
  try {
    tasks = await request('/tasks');
    connectionLabel.textContent = 'YOUR DAY, IN MOTION';
    render();
  } catch (error) {
    connectionLabel.textContent = 'CAN’T REACH THE API';
    taskList.innerHTML = '';
    const state = document.createElement('div');
    state.className = 'error-state';
    state.textContent = 'COULDN’T LOAD YOUR TASKS. CHECK THE API AND TRY AGAIN.';
    const retry = document.createElement('button');
    retry.className = 'filter-tab active';
    retry.type = 'button';
    retry.textContent = 'TRY AGAIN';
    retry.addEventListener('click', loadTasks);
    state.append(retry);
    taskList.append(state);
    showToast(error.message, true);
  }
}

async function updateTask(id, changes) {
  try {
    const updated = await request(`/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(changes) });
    tasks = tasks.map((task) => task.id === id ? updated : task);
    render();
  } catch (error) {
    showToast(error.message, true);
    render();
  }
}

async function deleteTask(id) {
  try {
    await request(`/tasks/${id}`, { method: 'DELETE' });
    tasks = tasks.filter((task) => task.id !== id);
    render();
    showToast('TASK DELETED. ONWARD!');
  } catch (error) {
    showToast(error.message, true);
  }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const title = titleInput.value.trim();
  if (!title) {
    titleInput.focus();
    return;
  }
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const created = await request('/tasks', {
      method: 'POST',
      body: JSON.stringify({ title, description: descriptionInput.value.trim() }),
    });
    tasks.push(created);
    titleInput.value = '';
    descriptionInput.value = '';
    filter = 'all';
    document.querySelectorAll('.filter-tab[data-filter]').forEach((tab) => tab.classList.toggle('active', tab.dataset.filter === filter));
    render();
    titleInput.focus();
    showToast('ON THE LIST. LET’S DO IT!');
  } catch (error) {
    showToast(error.message, true);
  } finally {
    submit.disabled = false;
  }
});

document.querySelectorAll('.filter-tab[data-filter]').forEach((tab) => {
  tab.addEventListener('click', () => {
    filter = tab.dataset.filter;
    document.querySelectorAll('.filter-tab[data-filter]').forEach((item) => item.classList.toggle('active', item === tab));
    render();
  });
});

loadTasks();
