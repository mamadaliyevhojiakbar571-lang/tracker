let transactions = JSON.parse(localStorage.getItem("expenses")) || [];
let currentType = "income";

const categoryIcons = {
  Food: "🍔", Transport: "🚗", Shopping: "🛍️",
  Health: "💊", Entertainment: "🎮", Salary: "💼", Other: "📦"
};

function setType(type) {
  currentType = type;
  const incBtn = document.getElementById("btn-income");
  const expBtn = document.getElementById("btn-expense");
  incBtn.className = "toggle" + (type === "income" ? " active income-type" : "");
  expBtn.className = "toggle" + (type === "expense" ? " active expense-type" : "");
}

function addTransaction() {
  const desc = document.getElementById("desc-input").value.trim();
  const amount = parseFloat(document.getElementById("amount-input").value);
  const category = document.getElementById("category-select").value;

  if (!desc || isNaN(amount) || amount <= 0) {
    alert("Please fill in all fields correctly.");
    return;
  }

  transactions.unshift({
    id: Date.now(),
    desc,
    amount,
    type: currentType,
    category,
    date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" })
  });

  document.getElementById("desc-input").value = "";
  document.getElementById("amount-input").value = "";

  save();
  render();
}

function deleteTransaction(id) {
  transactions = transactions.filter(t => t.id !== id);
  save();
  render();
}

function clearAll() {
  if (!confirm("Clear all transactions?")) return;
  transactions = [];
  save();
  render();
}

function save() {
  localStorage.setItem("expenses", JSON.stringify(transactions));
}

function render() {
  const income = transactions.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const expense = transactions.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0);
  const balance = income - expense;

  document.getElementById("balance").textContent = formatCurrency(balance);
  document.getElementById("total-income").textContent = formatCurrency(income);
  document.getElementById("total-expense").textContent = formatCurrency(expense);

  // Chart
  const cats = {};
  transactions.filter(t => t.type === "expense").forEach(t => {
    cats[t.category] = (cats[t.category] || 0) + t.amount;
  });

  const maxVal = Math.max(...Object.values(cats), 1);
  const chartEl = document.getElementById("chart-bars");
  const catEntries = Object.entries(cats).sort((a, b) => b[1] - a[1]);

  if (catEntries.length === 0) {
    chartEl.innerHTML = `<p style="color:#475569;font-size:13px;text-align:center">No expense data yet</p>`;
  } else {
    chartEl.innerHTML = catEntries.map(([cat, val]) => `
      <div class="bar-row">
        <span class="bar-label">${categoryIcons[cat] || "📦"} ${cat}</span>
        <div class="bar-track">
          <div class="bar-fill" style="width:${(val / maxVal) * 100}%"></div>
        </div>
        <span class="bar-val">${formatCurrency(val)}</span>
      </div>
    `).join("");
  }

  // List
  const listEl = document.getElementById("tx-list");
  if (transactions.length === 0) {
    listEl.innerHTML = `<p class="empty">No transactions yet 💤</p>`;
    return;
  }

  listEl.innerHTML = transactions.map(tx => `
    <div class="tx-item">
      <span class="tx-icon">${categoryIcons[tx.category] || "📦"}</span>
      <div class="tx-info">
        <div class="tx-desc">${escapeHtml(tx.desc)}</div>
        <div class="tx-meta">${tx.category} · ${tx.date}</div>
      </div>
      <span class="tx-amount ${tx.type}">${tx.type === "income" ? "+" : "-"}${formatCurrency(tx.amount)}</span>
      <button class="tx-delete" onclick="deleteTransaction(${tx.id})">🗑</button>
    </div>
  `).join("");
}

function formatCurrency(v) {
  return "$" + Math.abs(v).toFixed(2);
}

function escapeHtml(str) {
  return str.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
}

// Init type buttons
setType("income");
render();
