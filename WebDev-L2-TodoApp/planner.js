const controls = Object.fromEntries(
  ['form','task','date','priority','filter','count','list','add','cancel','composer-title','empty','empty-title','empty-copy','progress']
    .map(id => [id, document.getElementById(id)])
);
let tasks = [];
let editing = null;
try {
  const saved = JSON.parse(localStorage.getItem('focus-tasks') || '[]');
  if (Array.isArray(saved)) tasks = saved.filter(task => task && typeof task.name === 'string' && typeof task.done === 'boolean');
} catch {}

function endEdit() {
  editing = null;
  controls.form.reset();
  controls.add.textContent = 'Add task';
  controls['composer-title'].textContent = 'New task';
  controls.cancel.hidden = true;
}
function startEdit(task) {
  editing = task;
  controls.task.value = task.name;
  controls.date.value = task.date ?? '';
  controls.priority.value = ['High','Normal','Low'].includes(task.priority) ? task.priority : 'Normal';
  controls.add.textContent = 'Save task';
  controls['composer-title'].textContent = 'Edit task';
  controls.cancel.hidden = false;
  controls.task.focus();
}
function render() {
  try { localStorage.setItem('focus-tasks', JSON.stringify(tasks)); } catch {}
  const completed = tasks.filter(task => task.done).length;
  const activeFilter = controls.filter.value;
  const shown = tasks.filter(task => activeFilter === 'All' || (activeFilter === 'Completed' ? task.done : !task.done));
  controls.count.textContent = completed + ' / ' + tasks.length + ' completed';
  controls.progress.max = tasks.length || 1;
  controls.progress.value = completed;
  controls.list.replaceChildren();
  controls.empty.hidden = shown.length > 0;
  controls['empty-title'].textContent = tasks.length ? 'No ' + activeFilter.toLowerCase() + ' tasks' : 'No tasks yet';
  controls['empty-copy'].textContent = tasks.length ? 'Choose another filter to see more tasks.' : 'Add a task to start planning.';
  for (const task of shown) {
    const item = document.createElement('li');
    item.classList.toggle('done', task.done);
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.checked = task.done;
    box.setAttribute('aria-label', 'Complete ' + task.name);
    box.addEventListener('change', () => {
      task.done = box.checked;
      const index = shown.indexOf(task);
      render();
      if (activeFilter === 'All') controls.list.children[index]?.querySelector('input').focus();
      else controls.filter.focus();
    });
    const content = document.createElement('div');
    const name = document.createElement('span');
    name.className = 'task-name';
    name.textContent = task.name;
    const details = document.createElement('div');
    details.className = 'details';
    const tag = document.createElement('span');
    tag.textContent = ['High','Normal','Low'].includes(task.priority) ? task.priority : 'Normal';
    tag.className = 'priority ' + tag.textContent.toLowerCase();
    details.append(tag);
    if (task.date) {
      const date = document.createElement('time');
      date.dateTime = task.date;
      date.textContent = task.date;
      details.append(date);
    }
    content.append(name, details);
    const actions = document.createElement('div');
    actions.className = 'task-actions';
    for (const action of ['Edit', 'Delete']) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'secondary ' + action.toLowerCase();
      button.textContent = action;
      button.addEventListener('click', () => {
        if (action === 'Edit') return startEdit(task);
        if (editing === task) endEdit();
        const index = shown.indexOf(task);
        tasks = tasks.filter(entry => entry !== task);
        render();
        const focusItem = controls.list.children[Math.min(index, controls.list.children.length - 1)];
        (focusItem?.querySelector('button') || controls.task).focus();
      });
      actions.append(button);
    }
    item.append(box, content, actions);
    controls.list.append(item);
  }
}

controls.form.addEventListener('submit', event => {
  event.preventDefault();
  const name = controls.task.value.trim();
  if (!name) { controls.task.focus(); return; }
  const details = { name, date: controls.date.value, priority: controls.priority.value };
  if (editing) Object.assign(editing, details);
  else tasks.push({ ...details, done: false });
  endEdit();
  render();
  controls.task.focus();
});
controls.cancel.addEventListener('click', () => { endEdit(); controls.task.focus(); });
controls.filter.addEventListener('change', render);
render();
