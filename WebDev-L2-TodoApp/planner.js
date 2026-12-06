const get = id => document.getElementById(id);
const form = get('form');
const taskInput = get('task');
const filter = get('filter');
const pendingList = get('list');
const completedList = get('completed-list');
let editing = null;
let tasks = [];
try {
  const saved = JSON.parse(localStorage.getItem('focus-tasks') || '[]');
  if (Array.isArray(saved)) tasks = saved.filter(task => task && typeof task.name === 'string' && typeof task.done === 'boolean');
} catch {}
const priorities = ['Normal','High','Low'];

function button(title, classes, onClick) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = classes;
  b.textContent = title;
  if (onClick) b.addEventListener('click', onClick);
  return b;
}
function formField(form, title, input) {
  const label = document.createElement('label');
  label.textContent = title;
  label.append(input);
  form.append(label);
}
function editor(task) {
  const edit = document.createElement('form');
  edit.className = 'inline-editor';
  const name = document.createElement('input');
  name.required = true;
  name.maxLength = 150;
  name.value = task.name;
  formField(edit, 'Edit task text', name);
  const date = document.createElement('input');
  date.type = 'date';
  date.value = task.date || '';
  formField(edit, 'Edit deadline', date);
  const priority = document.createElement('select');
  for (const value of priorities) priority.add(new Option(value, value));
  priority.value = priorities.includes(task.priority) ? task.priority : 'Normal';
  formField(edit, 'Edit priority', priority);

  function close() {
    editing = null;
    render();
    const group = task.done ? completedList : pendingList;
    const index = tasks.filter(entry => entry.done === task.done).indexOf(task);
    group.children[index]?.querySelector('.edit').focus();
  }
  const actions = document.createElement('div');
  actions.className = 'form-actions';
  const save = button('Save task', 'primary');
  save.type = 'submit';
  actions.append(save, button('Cancel', 'secondary', close));
  edit.append(actions);
  edit.addEventListener('submit', event => {
    event.preventDefault();
    const value = name.value.trim();
    if (!value) { name.focus(); return; }
    Object.assign(task, {name:value, date:date.value, priority:priority.value});
    close();
  });
  return edit;
}
function timestamp(details, label, raw) {
  if (typeof raw !== 'string') return;
  const stamp = new Date(raw);
  if (Number.isNaN(stamp.getTime())) return;
  const time = document.createElement('time');
  time.dateTime = stamp.toISOString();
  time.textContent = label + ': ' + new Intl.DateTimeFormat(undefined,{dateStyle:'medium',timeStyle:'short'}).format(stamp);
  details.append(time);
}
function render() {
  try { localStorage.setItem('focus-tasks', JSON.stringify(tasks)); } catch {}
  const completed = tasks.filter(task => task.done).length;
  const pending = tasks.length - completed;
  get('count').textContent = completed + ' / ' + tasks.length + ' completed';
  get('pending-count').textContent = pending + ' pending';
  get('completed-count').textContent = completed + ' completed';
  get('progress').max = tasks.length || 1;
  get('progress').value = completed;
  get('pending-group').hidden = filter.value === 'Completed';
  get('completed-group').hidden = filter.value === 'Active';
  get('pending-empty').hidden = pending > 0;
  get('completed-empty').hidden = completed > 0;
  pendingList.replaceChildren();
  completedList.replaceChildren();
  for (const task of tasks) {
    const item = document.createElement('li');
    item.classList.toggle('done', task.done);
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = task.done;
    checkbox.setAttribute('aria-label', 'Mark complete: ' + task.name);
    checkbox.addEventListener('change', () => {
      task.done = checkbox.checked;
      task.completedAt = task.done ? new Date().toISOString() : null;
      editing = null;
      render();
      const group = task.done ? completedList : pendingList;
      const index = tasks.filter(entry => entry.done === task.done).indexOf(task);
      if (group.closest('[hidden]')) filter.focus();
      else group.children[index]?.querySelector('input').focus();
    });
    const content = document.createElement('div');
    const name = document.createElement('span');
    name.className = 'task-name';
    name.textContent = task.name;
    const details = document.createElement('div');
    details.className = 'details';
    const tag = document.createElement('span');
    tag.textContent = priorities.includes(task.priority) ? task.priority : 'Normal';
    tag.className = 'priority ' + tag.textContent.toLowerCase();
    details.append(tag);
    if (task.date) details.append('Due ' + task.date);
    timestamp(details, 'Added', task.createdAt);
    if (task.done) timestamp(details, 'Completed', task.completedAt);
    content.append(name, details);

    const actions = document.createElement('div');
    actions.className = 'task-actions';
    actions.append(button('Edit','secondary edit',() => {
      editing = task;
      render();
      document.querySelector('.inline-editor input')?.focus();
    }), button('Delete','secondary delete',() => {
      if (editing === task) editing = null;
      tasks = tasks.filter(entry => entry !== task);
      render();
      taskInput.focus();
    }));
    item.append(checkbox, content, actions);
    if (editing === task) item.append(editor(task));
    (task.done ? completedList : pendingList).append(item);
  }
}
form.addEventListener('submit', event => {
  event.preventDefault();
  const name = taskInput.value.trim();
  if (!name) { taskInput.focus(); return; }
  tasks.push({name, date:get('date').value, priority:get('priority').value, done:false, createdAt:new Date().toISOString()});
  if (filter.value === 'Completed') filter.value = 'All';
  form.reset();
  render();
  taskInput.focus();
});
filter.addEventListener('change',()=>{ editing = null; render(); });
render();
