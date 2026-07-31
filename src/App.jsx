import { useState, useEffect } from "react";
import { Plus, Bell, Trash2, TrendingDown, Calendar, X } from "lucide-react";

const CURRENCY = "$";

const PRESETS = [
  { name: "Netflix", color: "#E50914" },
  { name: "Spotify", color: "#1DB954" },
  { name: "YouTube Premium", color: "#FF0000" },
  { name: "ChatGPT Plus", color: "#10A37F" },
  { name: "iCloud+", color: "#0071E3" },
  { name: "Disney+", color: "#113CCF" },
  { name: "Amazon Prime", color: "#00A8E1" },
  { name: "Другое", color: "#C9A227" },
];

function daysUntil(dateStr) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(dateStr);
  target.setHours(0, 0, 0, 0);
  return Math.round((target - today) / 86400000);
}

function nextOccurrence(dateStr, period) {
  let d = new Date(dateStr);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  while (d < today) {
    if (period === "monthly") d.setMonth(d.getMonth() + 1);
    else d.setFullYear(d.getFullYear() + 1);
  }
  return d.toISOString().split("T")[0];
}

function monthlyEquivalent(amount, period) {
  return period === "yearly" ? amount / 12 : amount;
}

export default function App() {
  const [subs, setSubs] = useState(() => {
    try {
      const saved = localStorage.getItem("subs-list");
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: "",
    amount: "",
    date: "",
    period: "monthly",
    color: "#C9A227",
  });

  useEffect(() => {
    localStorage.setItem("subs-list", JSON.stringify(subs));
  }, [subs]);

  function addSub(e) {
    e.preventDefault();
    if (!form.name || !form.amount || !form.date) return;
    const newSub = {
      id: Date.now().toString(),
      name: form.name,
      amount: parseFloat(form.amount),
      date: nextOccurrence(form.date, form.period),
      period: form.period,
      color: form.color,
    };
    setSubs((s) => [...s, newSub]);
    setForm({ name: "", amount: "", date: "", period: "monthly", color: "#C9A227" });
    setShowForm(false);
  }

  function removeSub(id) {
    setSubs((s) => s.filter((x) => x.id !== id));
  }

  const total = subs.reduce((sum, s) => sum + monthlyEquivalent(s.amount, s.period), 0);
  const soon = subs
    .map((s) => ({ ...s, days: daysUntil(s.date) }))
    .filter((s) => s.days <= 3)
    .sort((a, b) => a.days - b.days);
  const sorted = [...subs].sort((a, b) => daysUntil(a.date) - daysUntil(b.date));

  return (
    <div style={{ background: "#0D1210", minHeight: "100vh", fontFamily: "'IBM Plex Sans', system-ui, sans-serif", color: "#EDEAE1" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Serif:wght@500;600&family=IBM+Plex+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; }
        body { margin: 0; }
        input:focus, select:focus, button:focus-visible {
          outline: 2px solid #C9A227;
          outline-offset: 2px;
        }
        @media (prefers-reduced-motion: reduce) {
          * { transition: none !important; animation: none !important; }
        }
      `}</style>

      <div style={{ maxWidth: 560, margin: "0 auto", padding: "40px 20px 100px" }}>
        <div style={{ marginBottom: 32 }}>
          <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, letterSpacing: "0.12em", color: "#7A8079", textTransform: "uppercase", marginBottom: 8 }}>
            Учёт подписок
          </div>
          <h1 style={{ fontFamily: "'IBM Plex Serif', serif", fontWeight: 600, fontSize: 32, margin: 0, lineHeight: 1.15 }}>
            Куда уходят деньги
          </h1>
        </div>

        <div style={{
          background: "linear-gradient(135deg, #16211C, #10160F)",
          border: "1px solid #2A332B",
          borderRadius: 16,
          padding: "24px 28px",
          marginBottom: 24,
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <div style={{ fontSize: 13, color: "#9CA69B", marginBottom: 6 }}>В месяц уходит</div>
              <div style={{ fontFamily: "'IBM Plex Serif', serif", fontSize: 40, fontWeight: 600, color: "#EDEAE1" }}>
                {CURRENCY}{total.toFixed(2)}
              </div>
            </div>
            <TrendingDown size={22} color="#C9A227" style={{ marginTop: 4 }} />
          </div>
          <div style={{ fontSize: 13, color: "#7A8079", marginTop: 4 }}>
            {subs.length} {subs.length === 1 ? "подписка" : "подписок"} · {CURRENCY}{(total * 12).toFixed(0)} в год
          </div>
        </div>

        {soon.length > 0 && (
          <div style={{ marginBottom: 24 }}>
            {soon.map((s) => (
              <div key={s.id} style={{
                display: "flex", alignItems: "center", gap: 10,
                background: "#241C10", border: "1px solid #4A3A16",
                borderRadius: 10, padding: "12px 16px", marginBottom: 8,
              }}>
                <Bell size={16} color="#C9A227" style={{ flexShrink: 0 }} />
                <span style={{ fontSize: 14, color: "#E8D9B0" }}>
                  {s.days === 0 ? "Сегодня" : s.days === 1 ? "Завтра" : `Через ${s.days} дн.`} спишут {CURRENCY}{s.amount} за <strong>{s.name}</strong>
                </span>
              </div>
            ))}
          </div>
        )}

        <div style={{ marginBottom: 20 }}>
          {sorted.length === 0 && (
            <div style={{ textAlign: "center", padding: "48px 20px", color: "#7A8079" }}>
              <Calendar size={28} style={{ marginBottom: 12, opacity: 0.5 }} />
              <div style={{ fontSize: 15 }}>Пока пусто. Добавь первую подписку —</div>
              <div style={{ fontSize: 15 }}>увидишь, сколько уходит на самом деле.</div>
            </div>
          )}
          {sorted.map((s) => {
            const days = daysUntil(s.date);
            return (
              <div key={s.id} style={{
                display: "flex", alignItems: "center", gap: 14,
                padding: "14px 4px", borderBottom: "1px solid #1E2620",
              }}>
                <div style={{
                  width: 8, height: 8, borderRadius: "50%",
                  background: s.color, flexShrink: 0,
                }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 15, fontWeight: 500, color: "#EDEAE1" }}>{s.name}</div>
                  <div style={{ fontSize: 13, color: "#7A8079" }}>
                    {s.period === "monthly" ? "ежемесячно" : "ежегодно"} · {days === 0 ? "сегодня" : days === 1 ? "завтра" : days < 0 ? "просрочено" : `через ${days} дн.`}
                  </div>
                </div>
                <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 15, color: "#EDEAE1" }}>
                  {CURRENCY}{s.amount}
                </div>
                <button
                  onClick={() => removeSub(s.id)}
                  aria-label={`Удалить ${s.name}`}
                  style={{
                    background: "none", border: "none", color: "#5A625B",
                    cursor: "pointer", padding: 6, display: "flex",
                  }}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            );
          })}
        </div>

        <button
          onClick={() => setShowForm(true)}
          style={{
            width: "100%", padding: "14px", borderRadius: 12,
            background: "#C9A227", color: "#0D1210", border: "none",
            fontSize: 15, fontWeight: 600, cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
          }}
        >
          <Plus size={18} /> Добавить подписку
        </button>
      </div>

      {showForm && (
        <div
          style={{
            position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)",
            display: "flex", alignItems: "flex-end", justifyContent: "center", zIndex: 50,
          }}
          onClick={() => setShowForm(false)}
        >
          <form
            onSubmit={addSub}
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#141C16", borderTop: "1px solid #2A332B",
              borderRadius: "20px 20px 0 0", padding: "24px 20px 32px",
              width: "100%", maxWidth: 560,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <h2 style={{ fontFamily: "'IBM Plex Serif', serif", fontSize: 20, margin: 0 }}>Новая подписка</h2>
              <button type="button" onClick={() => setShowForm(false)} style={{ background: "none", border: "none", color: "#7A8079", cursor: "pointer" }}>
                <X size={20} />
              </button>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
              {PRESETS.map((p) => (
                <button
                  type="button"
                  key={p.name}
                  onClick={() => setForm((f) => ({ ...f, name: p.name === "Другое" ? "" : p.name, color: p.color }))}
                  style={{
                    padding: "6px 12px", borderRadius: 20, fontSize: 13,
                    border: form.name === p.name ? `1px solid ${p.color}` : "1px solid #2A332B",
                    background: form.name === p.name ? `${p.color}22` : "transparent",
                    color: "#EDEAE1", cursor: "pointer",
                  }}
                >
                  {p.name}
                </button>
              ))}
            </div>

            <label style={{ display: "block", fontSize: 13, color: "#9CA69B", marginBottom: 6 }}>Название</label>
            <input
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="Netflix"
              style={{
                width: "100%", padding: "12px 14px", borderRadius: 10,
                background: "#0D1210", border: "1px solid #2A332B", color: "#EDEAE1",
                fontSize: 15, marginBottom: 14,
              }}
            />

            <div style={{ display: "flex", gap: 12, marginBottom: 14 }}>
              <div style={{ flex: 1 }}>
                <label style={{ display: "block", fontSize: 13, color: "#9CA69B", marginBottom: 6 }}>Сумма</label>
                <input
                  type="number"
                  step="0.01"
                  value={form.amount}
                  onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
                  placeholder="9.99"
                  style={{
                    width: "100%", padding: "12px 14px", borderRadius: 10,
                    background: "#0D1210", border: "1px solid #2A332B", color: "#EDEAE1", fontSize: 15,
                  }}
                />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ display: "block", fontSize: 13, color: "#9CA69B", marginBottom: 6 }}>Период</label>
                <select
                  value={form.period}
                  onChange={(e) => setForm((f) => ({ ...f, period: e.target.value }))}
                  style={{
                    width: "100%", padding: "12px 14px", borderRadius: 10,
                    background: "#0D1210", border: "1px solid #2A332B", color: "#EDEAE1", fontSize: 15,
                  }}
                >
                  <option value="monthly">В месяц</option>
                  <option value="yearly">В год</option>
                </select>
              </div>
            </div>

            <label style={{ display: "block", fontSize: 13, color: "#9CA69B", marginBottom: 6 }}>Дата списания</label>
            <input
              type="date"
              value={form.date}
              onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
              style={{
                width: "100%", padding: "12px 14px", borderRadius: 10,
                background: "#0D1210", border: "1px solid #2A332B", color: "#EDEAE1",
                fontSize: 15, marginBottom: 20,
              }}
            />

            <button
              type="submit"
              style={{
                width: "100%", padding: "14px", borderRadius: 10,
                background: "#C9A227", color: "#0D1210", border: "none",
                fontSize: 15, fontWeight: 600, cursor: "pointer",
              }}
            >
              Сохранить
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
