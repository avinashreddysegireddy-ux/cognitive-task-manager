const $ = id => document.getElementById(id);
const KEY = 'ctm-tasks';
const LEVEL = ['', 'Low', 'Medium', 'High'];

let tasks = [];
try { tasks = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) {}

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(tasks)); } catch (e) {}
}

// Higher score = better task to do now
function score(t) {
  const energy = +$('energy').value;
  let s = t.priority * 3;
  s += t.load <= energy ? 4 - (energy - t.load) : -4 * (t.load - energy);
  if (t.due) {
    const days = (new Date(t.due + 'T23:59:59') - Date.now()) / 86400000;
    if (days < 1) s += 6;
    else if (days < 3) s += 3;
  }
  return s;
}

function render() {
  const sorted = [...tasks].sort((a, b) => a.done - b.done || score(b) - score(a));
  const open = sorted.filter(t => !t.done);

  $('suggest').textContent = open.length
    ? 'Do this next: ' + open[0].title
    : 'Add a task to get a suggestion.';
  $('count').textContent = `Tasks (${open.length} open)`;

  $('list').replaceChildren(...sorted.map(t => {
    const li = document.createElement('li');
    if (t.done) li.className = 'done';

    const box = document.createElement('input');
    box.type = 'checkbox';
    box.checked = t.done;
    box.setAttribute('aria-label', 'Done: ' + t.title);
    box.onchange = () => { t.done = box.checked; save(); render(); };

    const info = document.createElement('div');
    const name = document.createElement('b');
    name.textContent = t.title;
    const meta = document.createElement('small');
    meta.textContent = `Effort: ${LEVEL[t.load]}, priority: ${LEVEL[t.priority]}` +
      (t.due ? `, due ${t.due}` : '');
    info.append(name, meta);

    const del = document.createElement('button');
    del.textContent = 'Delete';
    del.onclick = () => { tasks = tasks.filter(x => x !== t); save(); render(); };

    li.append(box, info, del);
    return li;
  }));
}

$('form').onsubmit = e => {
  e.preventDefault();
  const title = $('title').value.trim();
  if (!title) return;
  tasks.push({
    title,
    load: +$('load').value,
    priority: +$('priority').value,
    due: $('due').value,
    done: false
  });
  save();
  e.target.reset();
  render();
};

$('energy').onchange = render;
render();
