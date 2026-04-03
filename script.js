const STORAGE_KEY = 'calorie-counter-data-v1';

const elements = {
  goal: document.getElementById('goal'),
  consumed: document.getElementById('consumed'),
  remaining: document.getElementById('remaining'),
  progressText: document.getElementById('progressText'),
  goalText: document.getElementById('goalText'),
  progressBar: document.getElementById('progressBar'),
  foodForm: document.getElementById('foodForm'),
  foodName: document.getElementById('foodName'),
  foodCalories: document.getElementById('foodCalories'),
  foodCategory: document.getElementById('foodCategory'),
  foodList: document.getElementById('foodList'),
  emptyState: document.getElementById('emptyState'),
  clearAll: document.getElementById('clearAll'),
};

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

function loadData() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return { goal: 2000, entriesByDate: {} };
  }
  try {
    return JSON.parse(raw);
  } catch {
    return { goal: 2000, entriesByDate: {} };
  }
}

function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

let state = loadData();

function getTodayEntries() {
  const key = getTodayKey();
  return state.entriesByDate[key] || [];
}

function setTodayEntries(entries) {
  const key = getTodayKey();
  state.entriesByDate[key] = entries;
  saveData(state);
}

function formatCalories(value) {
  return `${value} kcal`;
}

function renderStats() {
  const entries = getTodayEntries();
  const consumed = entries.reduce((sum, item) => sum + item.calories, 0);
  const goal = Number(state.goal) || 0;
  const remaining = goal - consumed;
  const progress = goal > 0 ? Math.min((consumed / goal) * 100, 100) : 0;

  elements.consumed.textContent = formatCalories(consumed);
  elements.remaining.textContent = formatCalories(remaining);
  elements.progressText.textContent = `${Math.round(progress)}%`;
  elements.goalText.textContent = `Meta: ${formatCalories(goal)}`;
  elements.progressBar.style.width = `${progress}%`;
  elements.goal.value = goal;
}

function renderList() {
  const entries = getTodayEntries();
  elements.foodList.innerHTML = '';

  if (entries.length === 0) {
    elements.emptyState.style.display = 'block';
    return;
  }

  elements.emptyState.style.display = 'none';

  entries.forEach((item) => {
    const li = document.createElement('li');
    li.className = 'food-item';
    li.innerHTML = `
      <div class="food-meta">
        <strong>${item.name}</strong>
        <small>${item.category}</small>
      </div>
      <div class="food-actions">
        <span>${formatCalories(item.calories)}</span>
        <button class="delete-btn" data-id="${item.id}">Excluir</button>
      </div>
    `;
    elements.foodList.appendChild(li);
  });

  document.querySelectorAll('.delete-btn').forEach((button) => {
    button.addEventListener('click', () => {
      const id = button.getAttribute('data-id');
      const updated = getTodayEntries().filter((item) => item.id !== id);
      setTodayEntries(updated);
      render();
    });
  });
}

function render() {
  renderStats();
  renderList();
}

elements.foodForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const name = elements.foodName.value.trim();
  const calories = Number(elements.foodCalories.value);
  const category = elements.foodCategory.value;

  if (!name || calories < 0) return;

  const entries = getTodayEntries();
  entries.unshift({
    id: crypto.randomUUID(),
    name,
    calories,
    category,
  });

  setTodayEntries(entries);
  elements.foodForm.reset();
  render();
});

elements.goal.addEventListener('input', () => {
  state.goal = Number(elements.goal.value) || 0;
  saveData(state);
  renderStats();
});

elements.clearAll.addEventListener('click', () => {
  setTodayEntries([]);
  render();
});

render();
