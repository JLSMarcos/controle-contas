const listEl = document.getElementById("bill-list");
const emptyEl = document.getElementById("empty-message");
const totalPendingEl = document.getElementById("total-pending");
const totalPaidEl = document.getElementById("total-paid");
const statusFilterEl = document.getElementById("status-filter");
const feedbackEl = document.getElementById("feedback");

const formatBRL = (value) =>
  value == null
    ? "valor a informar"
    : Number(value).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const formatDate = (iso) => {
  if (!iso) return "sem vencimento";
  const [year, month, day] = iso.split("-");
  return `${day}/${month}/${year}`;
};

function showFeedback(message, type = "ok") {
  feedbackEl.textContent = message;
  feedbackEl.className = `feedback ${type}`;
  feedbackEl.hidden = false;
}

function clearFeedback() {
  feedbackEl.hidden = true;
  feedbackEl.textContent = "";
}

async function api(path, options = {}) {
  const response = await fetch(path, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  if (response.status === 204) return null;

  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { message: text };
    }
  }

  if (!response.ok) {
    const msg = data?.message || data?.error || `Erro ${response.status}`;
    throw new Error(msg);
  }
  return data;
}

function render(bills) {
  const sorted = [...bills].sort((a, b) =>
    (a.dueDate || "9999").localeCompare(b.dueDate || "9999")
  );

  const sum = (items) => items.reduce((total, b) => total + (Number(b.amount) || 0), 0);
  totalPendingEl.textContent = formatBRL(sum(bills.filter((b) => b.status !== "PAID")));
  totalPaidEl.textContent = formatBRL(sum(bills.filter((b) => b.status === "PAID")));
  emptyEl.hidden = bills.length > 0;

  listEl.innerHTML = "";
  for (const bill of sorted) {
    const isPaid = bill.status === "PAID";
    const li = document.createElement("li");
    li.className = `bill${isPaid ? " paid" : ""}`;
    li.innerHTML = `
      <div class="info">
        <div class="name"></div>
        <div class="meta"></div>
      </div>
      <div class="amount"></div>
      <button class="small toggle" type="button"></button>
      <button class="small danger remove" type="button">Excluir</button>
    `;

    li.querySelector(".name").textContent = bill.description;
    li.querySelector(".meta").textContent =
      `${bill.category || "Geral"} · Vence em ${formatDate(bill.dueDate)}` +
      (bill.recurring ? ` · todo mês (dia ${bill.dueDay ?? "-"})` : "") +
      (isPaid && bill.paidDate ? ` · pago em ${formatDate(bill.paidDate)}` : "") +
      (bill.note ? ` · ${bill.note}` : "");
    li.querySelector(".amount").textContent = formatBRL(bill.amount);

    const toggle = li.querySelector(".toggle");
    toggle.textContent = isPaid ? "Desfazer" : "Marcar paga";
    toggle.addEventListener("click", async () => {
      try {
        clearFeedback();
        const endpoint = isPaid ? `/api/bills/${bill.id}/reopen` : `/api/bills/${bill.id}/pay`;
        await api(endpoint, { method: "PATCH" });
        showFeedback(isPaid ? "Conta reaberta." : "Conta marcada como paga.");
        await load();
      } catch (err) {
        showFeedback(err.message, "error");
      }
    });

    li.querySelector(".remove").addEventListener("click", async () => {
      if (!confirm(`Excluir "${bill.description}"?`)) return;
      try {
        clearFeedback();
        await api(`/api/bills/${bill.id}`, { method: "DELETE" });
        showFeedback("Conta excluída.");
        await load();
      } catch (err) {
        showFeedback(err.message, "error");
      }
    });

    listEl.appendChild(li);
  }
}

async function load() {
  const status = statusFilterEl.value;
  const query = status === "ALL" ? "" : `?status=${encodeURIComponent(status)}`;
  const bills = await api(`/api/bills${query}`);
  render(bills || []);
}

statusFilterEl.addEventListener("change", async () => {
  try {
    clearFeedback();
    await load();
  } catch (err) {
    showFeedback(err.message, "error");
  }
});

document.getElementById("bill-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = new FormData(event.target);
  const dueDate = form.get("dueDate") || null;
  const recurring = form.get("recurring") === "on";
  const amountRaw = form.get("amount");

  try {
    clearFeedback();
    await api("/api/bills", {
      method: "POST",
      body: JSON.stringify({
        description: String(form.get("description") || "").trim(),
        category: String(form.get("category") || "").trim(),
        amount: amountRaw ? Number(amountRaw) : null,
        dueDate,
        note: String(form.get("note") || "").trim(),
        recurring,
        dueDay: dueDate ? Number(dueDate.split("-")[2]) : null,
        status: "PENDING",
      }),
    });
    event.target.reset();
    showFeedback("Conta cadastrada.");
    await load();
  } catch (err) {
    showFeedback(err.message, "error");
  }
});

document.getElementById("launch-next").addEventListener("click", async () => {
  const now = new Date();
  const next = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  try {
    clearFeedback();
    const created = await api("/api/bills/launch-next-month", {
      method: "POST",
      body: JSON.stringify({ year: next.getFullYear(), month: next.getMonth() + 1 }),
    });
    const count = Array.isArray(created) ? created.length : 0;
    showFeedback(
      count > 0
        ? `${count} conta(s) recorrente(s) lançada(s) para ${String(next.getMonth() + 1).padStart(2, "0")}/${next.getFullYear()}.`
        : "Nenhuma conta nova lançada (já existentes ou sem dia de vencimento)."
    );
    await load();
  } catch (err) {
    showFeedback(err.message, "error");
  }
});

load().catch((err) => showFeedback(err.message, "error"));