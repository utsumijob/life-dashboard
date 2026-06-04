const STORAGE_KEY = "lifeDashboard40s";
const categories = ["すべて", "旅行", "趣味", "人間関係", "健康", "お金"];

const initialState = {
  theme: "light",
  wealth: {
    age: 42,
    currentAssets: 6200000,
    monthlyInvest: 80000,
    annualRate: 4,
    targetAssets: 25000000
  },
  bucketFilter: "すべて",
  bucketList: [
    { id: crypto.randomUUID(), title: "家族で沖縄に長期滞在する", category: "旅行", done: false },
    { id: crypto.randomUUID(), title: "週2回の筋トレを習慣にする", category: "健康", done: true },
    { id: crypto.randomUUID(), title: "学生時代の友人と年1回集まる", category: "人間関係", done: false }
  ],
  notes: [
    { id: crypto.randomUUID(), title: "40代から資産形成を立て直すために最初に見た数字", date: "2026-05-01" }
  ],
  budgets: [
    { id: crypto.randomUUID(), month: "2026-01", income: 520000, expense: 390000 },
    { id: crypto.randomUUID(), month: "2026-02", income: 520000, expense: 410000 },
    { id: crypto.randomUUID(), month: "2026-03", income: 540000, expense: 420000 },
    { id: crypto.randomUUID(), month: "2026-04", income: 520000, expense: 385000 },
    { id: crypto.randomUUID(), month: "2026-05", income: 560000, expense: 430000 }
  ],
  goals: [
    { id: crypto.randomUUID(), age: 45, amount: 10000000 },
    { id: crypto.randomUUID(), age: 50, amount: 25000000 },
    { id: crypto.randomUUID(), age: 55, amount: 40000000 }
  ]
};

let state = loadState();

const yen = new Intl.NumberFormat("ja-JP", {
  style: "currency",
  currency: "JPY",
  maximumFractionDigits: 0
});

const els = {
  themeToggle: document.querySelector("#themeToggle"),
  resetDemoButton: document.querySelector("#resetDemoButton"),
  addGoalButton: document.querySelector("#addGoalButton"),
  ageInput: document.querySelector("#ageInput"),
  currentAssetsInput: document.querySelector("#currentAssetsInput"),
  monthlyInvestInput: document.querySelector("#monthlyInvestInput"),
  annualRateInput: document.querySelector("#annualRateInput"),
  targetAssetsInput: document.querySelector("#targetAssetsInput"),
  wealthFutureValue: document.querySelector("#wealthFutureValue"),
  targetAgeValue: document.querySelector("#targetAgeValue"),
  summaryCurrentAssets: document.querySelector("#summaryCurrentAssets"),
  summaryTargetAge: document.querySelector("#summaryTargetAge"),
  summaryBucketRate: document.querySelector("#summaryBucketRate"),
  summaryNoteCount: document.querySelector("#summaryNoteCount"),
  wealthChart: document.querySelector("#wealthChart"),
  goalForm: document.querySelector("#goalForm"),
  goalAgeInput: document.querySelector("#goalAgeInput"),
  goalAmountInput: document.querySelector("#goalAmountInput"),
  goalList: document.querySelector("#goalList"),
  bucketForm: document.querySelector("#bucketForm"),
  bucketTitleInput: document.querySelector("#bucketTitleInput"),
  bucketCategoryInput: document.querySelector("#bucketCategoryInput"),
  bucketFilters: document.querySelector("#bucketFilters"),
  bucketList: document.querySelector("#bucketList"),
  bucketProgressText: document.querySelector("#bucketProgressText"),
  bucketProgressBar: document.querySelector("#bucketProgressBar"),
  noteThemeInput: document.querySelector("#noteThemeInput"),
  generateTitleButton: document.querySelector("#generateTitleButton"),
  titleSuggestions: document.querySelector("#titleSuggestions"),
  noteForm: document.querySelector("#noteForm"),
  noteTitleInput: document.querySelector("#noteTitleInput"),
  noteDateInput: document.querySelector("#noteDateInput"),
  noteCountBadge: document.querySelector("#noteCountBadge"),
  noteList: document.querySelector("#noteList"),
  budgetForm: document.querySelector("#budgetForm"),
  budgetMonthInput: document.querySelector("#budgetMonthInput"),
  incomeInput: document.querySelector("#incomeInput"),
  expenseInput: document.querySelector("#expenseInput"),
  currentBalanceValue: document.querySelector("#currentBalanceValue"),
  savingRateValue: document.querySelector("#savingRateValue"),
  budgetChart: document.querySelector("#budgetChart"),
  budgetList: document.querySelector("#budgetList")
};

function loadState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return structuredClone(initialState);
  try {
    return { ...structuredClone(initialState), ...JSON.parse(raw) };
  } catch {
    return structuredClone(initialState);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function formatMonth(value) {
  const [year, month] = value.split("-");
  return `${year}年${Number(month)}月`;
}

function numberValue(input, fallback = 0) {
  const value = Number(input.value);
  return Number.isFinite(value) ? value : fallback;
}

function calculateWealth(years = 30) {
  const monthlyRate = state.wealth.annualRate / 100 / 12;
  let total = state.wealth.currentAssets;
  const points = [{ year: 0, age: state.wealth.age, principal: total, total }];
  let targetAge = null;

  for (let month = 1; month <= years * 12; month += 1) {
    total = total * (1 + monthlyRate) + state.wealth.monthlyInvest;
    const age = state.wealth.age + month / 12;
    if (!targetAge && total >= state.wealth.targetAssets) {
      targetAge = age;
    }
    if (month % 12 === 0) {
      points.push({
        year: month / 12,
        age: Math.round(age),
        principal: state.wealth.currentAssets + state.wealth.monthlyInvest * month,
        total
      });
    }
  }

  return { points, futureValue: total, targetAge };
}

function drawLineChart(canvas, series, options) {
  const ctx = canvas.getContext("2d");
  const ratio = window.devicePixelRatio || 1;
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  canvas.width = Math.floor(width * ratio);
  canvas.height = Math.floor(height * ratio);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, width, height);

  const padding = { top: 24, right: 18, bottom: 44, left: 72 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;
  const flatValues = series.flatMap((item) => item.points.map((point) => point.value));
  const maxValue = Math.max(...flatValues, 1);
  const roundedMax = Math.ceil(maxValue / options.step) * options.step;
  const maxIndex = Math.max(...series.flatMap((item) => item.points.map((point) => point.index)), 1);

  const x = (index) => padding.left + (index / maxIndex) * chartWidth;
  const y = (value) => padding.top + chartHeight - (value / roundedMax) * chartHeight;

  ctx.lineWidth = 1;
  ctx.strokeStyle = getCss("--line");
  ctx.fillStyle = getCss("--muted");
  ctx.font = "12px sans-serif";
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";

  for (let i = 0; i <= 4; i += 1) {
    const value = (roundedMax / 4) * i;
    const lineY = y(value);
    ctx.beginPath();
    ctx.moveTo(padding.left, lineY);
    ctx.lineTo(width - padding.right, lineY);
    ctx.stroke();
    ctx.fillText(compactYen(value), padding.left - 9, lineY);
  }

  series.forEach((item) => {
    ctx.strokeStyle = item.color;
    ctx.lineWidth = item.width || 3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    item.points.forEach((point, index) => {
      if (index === 0) ctx.moveTo(x(point.index), y(point.value));
      else ctx.lineTo(x(point.index), y(point.value));
    });
    ctx.stroke();
  });

  ctx.fillStyle = getCss("--muted");
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  const labelCount = Math.min(maxIndex, 5);
  for (let i = 0; i <= labelCount; i += 1) {
    const index = Math.round((maxIndex / labelCount) * i);
    ctx.fillText(options.label(index), x(index), padding.top + chartHeight + 14);
  }
}

function drawBarChart(canvas, rows) {
  const ctx = canvas.getContext("2d");
  const ratio = window.devicePixelRatio || 1;
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  canvas.width = Math.floor(width * ratio);
  canvas.height = Math.floor(height * ratio);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, width, height);

  const padding = { top: 24, right: 18, bottom: 46, left: 72 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;
  const maxValue = Math.max(...rows.flatMap((row) => [row.income, row.expense]), 1);
  const roundedMax = Math.ceil(maxValue / 100000) * 100000;
  const groupWidth = chartWidth / Math.max(rows.length, 1);
  const barWidth = Math.min(28, groupWidth * 0.28);
  const y = (value) => padding.top + chartHeight - (value / roundedMax) * chartHeight;

  ctx.strokeStyle = getCss("--line");
  ctx.fillStyle = getCss("--muted");
  ctx.font = "12px sans-serif";
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";

  for (let i = 0; i <= 4; i += 1) {
    const value = (roundedMax / 4) * i;
    const lineY = y(value);
    ctx.beginPath();
    ctx.moveTo(padding.left, lineY);
    ctx.lineTo(width - padding.right, lineY);
    ctx.stroke();
    ctx.fillText(compactYen(value), padding.left - 9, lineY);
  }

  rows.forEach((row, index) => {
    const center = padding.left + groupWidth * index + groupWidth / 2;
    const incomeHeight = padding.top + chartHeight - y(row.income);
    const expenseHeight = padding.top + chartHeight - y(row.expense);

    ctx.fillStyle = getCss("--primary");
    ctx.fillRect(center - barWidth - 2, y(row.income), barWidth, incomeHeight);
    ctx.fillStyle = getCss("--accent");
    ctx.fillRect(center + 2, y(row.expense), barWidth, expenseHeight);
    ctx.fillStyle = getCss("--muted");
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText(row.month.slice(5), center, padding.top + chartHeight + 14);
  });
}

function getCss(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

function compactYen(value) {
  if (value >= 100000000) return `${Math.round(value / 100000000)}億`;
  if (value >= 10000) return `${Math.round(value / 10000)}万`;
  return `${Math.round(value)}`;
}

function renderWealth() {
  els.ageInput.value = state.wealth.age;
  els.currentAssetsInput.value = state.wealth.currentAssets;
  els.monthlyInvestInput.value = state.wealth.monthlyInvest;
  els.annualRateInput.value = state.wealth.annualRate;
  els.targetAssetsInput.value = state.wealth.targetAssets;

  const projection = calculateWealth();
  const last = projection.points[projection.points.length - 1];
  const targetText = projection.targetAge ? `${Math.ceil(projection.targetAge)}歳` : "30年超";

  els.wealthFutureValue.textContent = yen.format(projection.futureValue);
  els.targetAgeValue.textContent = targetText;
  els.summaryCurrentAssets.textContent = yen.format(state.wealth.currentAssets);
  els.summaryTargetAge.textContent = targetText;

  drawLineChart(
    els.wealthChart,
    [
      {
        color: getCss("--accent"),
        width: 3,
        points: projection.points.map((point) => ({ index: point.year, value: point.principal }))
      },
      {
        color: getCss("--primary"),
        width: 4,
        points: projection.points.map((point) => ({ index: point.year, value: point.total }))
      }
    ],
    {
      step: 5000000,
      label: (index) => `${state.wealth.age + index}歳`
    }
  );

  renderGoals(last.total);
}

function renderGoals() {
  const projection = calculateWealth(Math.max(30, Math.max(...state.goals.map((goal) => goal.age - state.wealth.age), 1)));
  els.goalList.innerHTML = "";
  state.goals
    .slice()
    .sort((a, b) => a.age - b.age)
    .forEach((goal) => {
      const point = projection.points.find((item) => item.age === goal.age);
      const expected = point ? point.total : 0;
      const reached = expected >= goal.amount;
      const item = document.createElement("div");
      item.className = "goal-item";
      item.innerHTML = `
        <div>
          <strong>${goal.age}歳 ${yen.format(goal.amount)}</strong>
          <span class="subtext">予想: ${yen.format(expected)} / ${reached ? "達成圏内" : "要調整"}</span>
        </div>
        <button class="delete-button" type="button" data-delete-goal="${goal.id}">削除</button>
      `;
      els.goalList.append(item);
    });
}

function renderBucket() {
  const total = state.bucketList.length;
  const completed = state.bucketList.filter((item) => item.done).length;
  const rate = total ? Math.round((completed / total) * 100) : 0;
  els.bucketProgressText.textContent = `${rate}%`;
  els.bucketProgressBar.style.width = `${rate}%`;
  els.summaryBucketRate.textContent = `${rate}%`;

  els.bucketFilters.innerHTML = "";
  categories.forEach((category) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = category;
    button.className = category === state.bucketFilter ? "active" : "";
    button.addEventListener("click", () => {
      state.bucketFilter = category;
      saveState();
      renderBucket();
    });
    els.bucketFilters.append(button);
  });

  const visibleItems = state.bucketList.filter(
    (item) => state.bucketFilter === "すべて" || item.category === state.bucketFilter
  );
  els.bucketList.innerHTML = "";
  visibleItems.forEach((item) => {
    const row = document.createElement("div");
    row.className = `bucket-item ${item.done ? "completed" : ""}`;
    row.innerHTML = `
      <label class="check-row">
        <input type="checkbox" ${item.done ? "checked" : ""} data-toggle-bucket="${item.id}" />
        <span>
          <strong>${escapeHtml(item.title)}</strong>
          <span class="subtext">${item.category}</span>
        </span>
      </label>
      <button class="delete-button" type="button" data-delete-bucket="${item.id}">削除</button>
    `;
    els.bucketList.append(row);
  });
}

function renderNotes() {
  els.noteCountBadge.textContent = `${state.notes.length}本`;
  els.summaryNoteCount.textContent = `${state.notes.length}本`;
  els.noteList.innerHTML = "";
  state.notes
    .slice()
    .sort((a, b) => b.date.localeCompare(a.date))
    .forEach((note) => {
      const row = document.createElement("div");
      row.className = "note-item";
      row.innerHTML = `
        <div>
          <strong>${escapeHtml(note.title)}</strong>
          <span class="subtext">公開日: ${note.date || "未定"}</span>
        </div>
        <button class="delete-button" type="button" data-delete-note="${note.id}">削除</button>
      `;
      els.noteList.append(row);
    });
}

function renderBudget() {
  const rows = state.budgets.slice().sort((a, b) => a.month.localeCompare(b.month));
  const latest = rows[rows.length - 1];
  const totalIncome = rows.reduce((sum, row) => sum + row.income, 0);
  const totalBalance = rows.reduce((sum, row) => sum + row.income - row.expense, 0);
  const savingRate = totalIncome ? Math.round((totalBalance / totalIncome) * 100) : 0;

  els.currentBalanceValue.textContent = latest ? yen.format(latest.income - latest.expense) : yen.format(0);
  els.savingRateValue.textContent = `${savingRate}%`;
  drawBarChart(els.budgetChart, rows.slice(-8));

  els.budgetList.innerHTML = "";
  rows
    .slice(-6)
    .reverse()
    .forEach((row) => {
      const item = document.createElement("div");
      item.className = "budget-item";
      item.innerHTML = `
        <div>
          <strong>${formatMonth(row.month)} ${yen.format(row.income - row.expense)}</strong>
          <span class="subtext">収入 ${yen.format(row.income)} / 支出 ${yen.format(row.expense)}</span>
        </div>
        <button class="delete-button" type="button" data-delete-budget="${row.id}">削除</button>
      `;
      els.budgetList.append(item);
    });
}

function renderTheme() {
  document.documentElement.dataset.theme = state.theme;
  els.themeToggle.checked = state.theme === "dark";
}

function renderAll() {
  renderTheme();
  renderWealth();
  renderBucket();
  renderNotes();
  renderBudget();
}

function generateTitles(theme) {
  const topic = theme.trim() || "40代の暮らし";
  return [
    `${topic}を始めて変わった、平日の小さな選択`,
    `40代会社員が${topic}で最初に整えた3つのこと`,
    `${topic}を続けるために、やめたこと・残したこと`
  ];
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (char) => {
    const map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" };
    return map[char];
  });
}

function setDefaultMonth() {
  const now = new Date();
  const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  els.budgetMonthInput.value = month;
  els.noteDateInput.value = now.toISOString().slice(0, 10);
}

["ageInput", "currentAssetsInput", "monthlyInvestInput", "annualRateInput", "targetAssetsInput"].forEach((key) => {
  els[key].addEventListener("input", () => {
    state.wealth = {
      age: numberValue(els.ageInput, 42),
      currentAssets: numberValue(els.currentAssetsInput),
      monthlyInvest: numberValue(els.monthlyInvestInput),
      annualRate: numberValue(els.annualRateInput),
      targetAssets: numberValue(els.targetAssetsInput)
    };
    saveState();
    renderWealth();
  });
});

els.themeToggle.addEventListener("change", () => {
  state.theme = els.themeToggle.checked ? "dark" : "light";
  saveState();
  renderAll();
});

els.resetDemoButton.addEventListener("click", () => {
  state = structuredClone(initialState);
  saveState();
  setDefaultMonth();
  renderAll();
});

els.addGoalButton.addEventListener("click", () => {
  els.goalAgeInput.focus();
});

els.goalForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const age = numberValue(els.goalAgeInput);
  const amount = numberValue(els.goalAmountInput);
  if (!age || !amount) return;
  state.goals.push({ id: crypto.randomUUID(), age, amount });
  els.goalForm.reset();
  saveState();
  renderGoals();
});

els.goalList.addEventListener("click", (event) => {
  const id = event.target.dataset.deleteGoal;
  if (!id) return;
  state.goals = state.goals.filter((goal) => goal.id !== id);
  saveState();
  renderGoals();
});

els.bucketForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = els.bucketTitleInput.value.trim();
  if (!title) return;
  state.bucketList.push({
    id: crypto.randomUUID(),
    title,
    category: els.bucketCategoryInput.value,
    done: false
  });
  els.bucketTitleInput.value = "";
  saveState();
  renderBucket();
});

els.bucketList.addEventListener("change", (event) => {
  const id = event.target.dataset.toggleBucket;
  if (!id) return;
  const item = state.bucketList.find((entry) => entry.id === id);
  if (item) item.done = event.target.checked;
  saveState();
  renderBucket();
});

els.bucketList.addEventListener("click", (event) => {
  const id = event.target.dataset.deleteBucket;
  if (!id) return;
  state.bucketList = state.bucketList.filter((item) => item.id !== id);
  saveState();
  renderBucket();
});

els.generateTitleButton.addEventListener("click", () => {
  els.titleSuggestions.innerHTML = "";
  generateTitles(els.noteThemeInput.value).forEach((title) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = title;
    button.addEventListener("click", () => {
      els.noteTitleInput.value = title;
    });
    els.titleSuggestions.append(button);
  });
});

els.noteForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = els.noteTitleInput.value.trim();
  if (!title) return;
  state.notes.push({
    id: crypto.randomUUID(),
    title,
    date: els.noteDateInput.value
  });
  els.noteTitleInput.value = "";
  saveState();
  renderNotes();
});

els.noteList.addEventListener("click", (event) => {
  const id = event.target.dataset.deleteNote;
  if (!id) return;
  state.notes = state.notes.filter((note) => note.id !== id);
  saveState();
  renderNotes();
});

els.budgetForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const month = els.budgetMonthInput.value;
  if (!month) return;
  const existing = state.budgets.find((row) => row.month === month);
  if (existing) {
    existing.income = numberValue(els.incomeInput);
    existing.expense = numberValue(els.expenseInput);
  } else {
    state.budgets.push({
      id: crypto.randomUUID(),
      month,
      income: numberValue(els.incomeInput),
      expense: numberValue(els.expenseInput)
    });
  }
  els.incomeInput.value = "";
  els.expenseInput.value = "";
  saveState();
  renderBudget();
});

els.budgetList.addEventListener("click", (event) => {
  const id = event.target.dataset.deleteBudget;
  if (!id) return;
  state.budgets = state.budgets.filter((row) => row.id !== id);
  saveState();
  renderBudget();
});

window.addEventListener("resize", () => {
  renderWealth();
  renderBudget();
});

setDefaultMonth();
renderAll();
