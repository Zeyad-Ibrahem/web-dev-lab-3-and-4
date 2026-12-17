"use strict";
const storageKey = 'zeyad-lab4-tasks';
const tasksElement = document.querySelector('#tasks');
const countElement = document.querySelector('#count');
const emptyElement = document.querySelector('#empty');
const form = document.querySelector('#add-form');
const input = document.querySelector('#new-task');
let tasks = loadTasks();
let filter = 'all';
function loadTasks() {
    try {
        const parsed = JSON.parse(localStorage.getItem(storageKey) || '[]');
        if (Array.isArray(parsed))
            return parsed.filter((task) => typeof task.id === 'string' && typeof task.text === 'string' && typeof task.completed === 'boolean');
    }
    catch { /* Ignore invalid saved data. */ }
    return [];
}
function save() { localStorage.setItem(storageKey, JSON.stringify(tasks)); }
function render() {
    tasksElement.replaceChildren();
    const visible = tasks.filter(task => filter === 'all' || (filter === 'completed') === task.completed);
    for (const task of visible) {
        const li = document.createElement('li');
        li.className = task.completed ? 'completed' : '';
        li.dataset.id = task.id;
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = task.completed;
        checkbox.setAttribute('aria-label', `Complete ${task.text}`);
        const label = document.createElement('label');
        label.textContent = task.text;
        const remove = document.createElement('button');
        remove.type = 'button';
        remove.dataset.action = 'remove';
        remove.setAttribute('aria-label', `Remove ${task.text}`);
        remove.textContent = '×';
        li.append(checkbox, label, remove);
        tasksElement.append(li);
    }
    const remaining = tasks.filter(task => !task.completed).length;
    countElement.textContent = `${remaining} item${remaining === 1 ? '' : 's'} left`;
    emptyElement.hidden = visible.length > 0;
    document.querySelectorAll('[data-filter]').forEach(button => button.classList.toggle('active', button.dataset.filter === filter));
    save();
}
form.addEventListener('submit', event => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text)
        return;
    tasks.unshift({ id: crypto.randomUUID(), text, completed: false });
    input.value = '';
    render();
    input.focus();
});
tasksElement.addEventListener('change', event => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement) || target.type !== 'checkbox')
        return;
    const task = tasks.find(item => item.id === target.closest('li')?.dataset.id);
    if (task) {
        task.completed = target.checked;
        render();
    }
});
tasksElement.addEventListener('click', event => {
    const target = event.target;
    if (target.dataset.action !== 'remove')
        return;
    tasks = tasks.filter(task => task.id !== target.closest('li')?.dataset.id);
    render();
});
tasksElement.addEventListener('dblclick', event => {
    const target = event.target;
    if (target.tagName !== 'LABEL')
        return;
    const li = target.closest('li');
    const task = tasks.find(item => item.id === li.dataset.id);
    const editor = document.createElement('input');
    editor.className = 'edit';
    editor.value = task.text;
    editor.maxLength = 120;
    target.replaceWith(editor);
    editor.focus();
    editor.select();
    let finished = false;
    const finish = (saveEdit) => {
        if (finished)
            return;
        finished = true;
        const text = editor.value.trim();
        if (saveEdit && text)
            task.text = text;
        render();
    };
    editor.addEventListener('keydown', e => { if (e.key === 'Enter')
        finish(true); if (e.key === 'Escape')
        finish(false); });
    editor.addEventListener('blur', () => finish(true));
});
document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => { filter = button.dataset.filter; render(); }));
document.querySelector('#clear-completed').addEventListener('click', () => { tasks = tasks.filter(task => !task.completed); render(); });
document.querySelector('#clear-all').addEventListener('click', () => { tasks = []; render(); });
render();
