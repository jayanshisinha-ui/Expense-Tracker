const { useState, useEffect, useMemo } = React;

const CATEGORIES = ["Food", "Travel", "Shopping", "Bills", "Health", "Other"];
const STORAGE_KEY = "expense-tracker-v1";

const today = () => new Date().toISOString().slice(0, 10);
const money = (n) => "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 2 });

function loadExpenses() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch (e) {
    return [];
  }
}

/* ---------- Header ---------- */
function Header() {
  return (
    <header>
      <h1>Expense Tracker</h1>
      <p>Add what you spend. See where it goes.</p>
    </header>
  );
}

/* ---------- Summary cards ---------- */
function Summary({ expenses }) {
  const total = expenses.reduce((s, e) => s + e.amount, 0);

  const byCat = {};
  expenses.forEach((e) => { byCat[e.category] = (byCat[e.category] || 0) + e.amount; });
  const top = Object.entries(byCat).sort((a, b) => b[1] - a[1])[0];

  const month = today().slice(0, 7);
  const thisMonth = expenses.filter((e) => e.date.startsWith(month)).reduce((s, e) => s + e.amount, 0);

  return (
    <div className="summary">
      <div className="card">
        <div className="stat-label">Total spent</div>
        <div className="stat-value">{money(total)}</div>
      </div>
      <div className="card">
        <div className="stat-label">This month</div>
        <div className="stat-value">{money(thisMonth)}</div>
      </div>
      <div className="card">
        <div className="stat-label">Top category</div>
        <div className="stat-value small">{top ? `${top[0]} (${money(top[1])})` : "None yet"}</div>
      </div>
    </div>
  );
}

/* ---------- Add expense form ---------- */
function ExpenseForm({ onAdd }) {
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [date, setDate] = useState(today());
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const value = parseFloat(amount);
    if (!title.trim()) return setError("Enter a title for the expense.");
    if (!value || value <= 0) return setError("Enter an amount greater than 0.");
    if (!date) return setError("Pick a date.");

    onAdd({ id: Date.now(), title: title.trim(), amount: value, category, date });
    setTitle(""); setAmount(""); setError("");
  };

  return (
    <form className="card" onSubmit={handleSubmit} noValidate>
      <h2>Add expense</h2>

      <div className="field">
        <label htmlFor="title">Title</label>
        <input id="title" value={title} placeholder="e.g. Lunch" onChange={(e) => setTitle(e.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="amount">Amount (₹)</label>
        <input id="amount" type="number" min="0" step="0.01" value={amount} placeholder="0.00"
               onChange={(e) => setAmount(e.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="category">Category</label>
        <select id="category" value={category} onChange={(e) => setCategory(e.target.value)}>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>
      <div className="field">
        <label htmlFor="date">Date</label>
        <input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      </div>

      {error && <p className="error">{error}</p>}
      <button type="submit" className="btn-primary">Add expense</button>
    </form>
  );
}

/* ---------- Spending by category ---------- */
function Breakdown({ expenses }) {
  const total = expenses.reduce((s, e) => s + e.amount, 0);
  const rows = CATEGORIES
    .map((c) => ({ name: c, sum: expenses.filter((e) => e.category === c).reduce((s, e) => s + e.amount, 0) }))
    .filter((r) => r.sum > 0)
    .sort((a, b) => b.sum - a.sum);

  return (
    <div className="card">
      <h2>Spending by category</h2>
      {rows.length === 0 && <p className="empty">Nothing to show yet.</p>}
      {rows.map((r) => {
        const pct = total ? (r.sum / total) * 100 : 0;
        return (
          <div className="bar-row" key={r.name}>
            <div className="bar-top"><span>{r.name}</span><span>{money(r.sum)} · {pct.toFixed(0)}%</span></div>
            <div className="bar-track"><div className="bar-fill" style={{ width: pct + "%" }} /></div>
          </div>
        );
      })}
    </div>
  );
}

/* ---------- Expense list with filters ---------- */
function ExpenseList({ expenses, onDelete, onClear }) {
  const [search, setSearch] = useState("");
  const [cat, setCat] = useState("All");
  const [confirming, setConfirming] = useState(false);

  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    return expenses
      .filter((e) => (cat === "All" || e.category === cat) && e.title.toLowerCase().includes(q))
      .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
  }, [expenses, search, cat]);

  const shownTotal = shown.reduce((s, e) => s + e.amount, 0);

  return (
    <div className="card">
      <div className="list-head">
        <h2>Expenses ({shown.length})</h2>
        <div className="filters">
          <input placeholder="Search title" value={search} onChange={(e) => setSearch(e.target.value)} />
          <select value={cat} onChange={(e) => setCat(e.target.value)}>
            <option value="All">All categories</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      {shown.length === 0 && (
        <p className="empty">{expenses.length === 0 ? "No expenses yet. Add your first one." : "No expenses match your filters."}</p>
      )}

      {shown.map((e) => (
        <div className="expense" key={e.id}>
          <div className="expense-main">
            <div className="expense-title">{e.title}</div>
            <div className="expense-meta"><span className="tag">{e.category}</span>{e.date}</div>
          </div>
          <div className="amount">{money(e.amount)}</div>
          <button className="btn-link" onClick={() => onDelete(e.id)}>Delete</button>
        </div>
      ))}

      {expenses.length > 0 && (
        <div className="list-foot">
          <span>Shown total: <strong>{money(shownTotal)}</strong></span>
          {!confirming ? (
            <button className="btn-link" onClick={() => setConfirming(true)}>Clear all</button>
          ) : (
            <>
              <span>Delete everything?</span>
              <button className="btn-danger" onClick={() => { onClear(); setConfirming(false); }}>Yes, clear</button>
              <button className="btn-ghost" onClick={() => setConfirming(false)}>Cancel</button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

/* ---------- App ---------- */
function App() {
  const [expenses, setExpenses] = useState(loadExpenses);

  // save to the browser whenever the list changes
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses)); } catch (e) {}
  }, [expenses]);

  const add = (exp) => setExpenses([exp, ...expenses]);
  const remove = (id) => setExpenses(expenses.filter((e) => e.id !== id));
  const clear = () => setExpenses([]);

  return (
    <>
      <Header />
      <main>
        <Summary expenses={expenses} />
        <div className="layout">
          <div className="side">
            <ExpenseForm onAdd={add} />
            <Breakdown expenses={expenses} />
          </div>
          <ExpenseList expenses={expenses} onDelete={remove} onClear={clear} />
        </div>
      </main>
    </>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);