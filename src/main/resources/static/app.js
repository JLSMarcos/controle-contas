const editModal = document.getElementById("edit-modal");
const editForm = document.getElementById("edit-form");
const editAmount = document.getElementById("edit-amount");
const editDescription = document.getElementById("edit-description");
const editCurrent = document.getElementById("edit-current");
const editCancel = document.getElementById("edit-cancel");
const editSave = document.getElementById("edit-save");
const editError = document.getElementById("edit-error");

const deleteModal = document.getElementById("delete-modal");
const deleteForm = document.getElementById("delete-form");
const deleteDescription = document.getElementById("delete-description");
const deleteAmount = document.getElementById("delete-amount");
const deleteCancel = document.getElementById("delete-cancel");
const deleteConfirm = document.getElementById("delete-confirm");
const deleteError = document.getElementById("delete-error");

const paymentModal = document.getElementById("payment-modal");
const paymentDate = document.getElementById("payment-date");
const paymentDescription = document.getElementById("payment-description");
const paymentAmount = document.getElementById("payment-amount");
const paymentDueDate = document.getElementById("payment-due-date");
const paymentCancel = document.getElementById("payment-cancel");
const paymentClose = document.getElementById("payment-close");
const paymentConfirm = document.getElementById("payment-confirm");
const paymentError = document.getElementById("payment-error");
const paymentForm = document.getElementById("payment-form");

let editingBillId = null;
let deletingBillId = null;
let payingBillId = null;

const listEl = document.getElementById("bill-list");
const emptyEl = document.getElementById("empty-message");
const totalPendingEl = document.getElementById("total-pending");
const totalPaidEl = document.getElementById("total-paid");
const statusFilterEl = document.getElementById("status-filter");
const feedbackEl = document.getElementById("feedback");
const paymentAnnouncementEl = document.getElementById("payment-announcement");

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
    const isPending = bill.status === "PENDING";
    const li = document.createElement("li");
    li.className = `bill${isPaid ? " paid" : ""}`;
    li.innerHTML = `
      <div class="info">
          <div class="bill-details">
            <div class="name"></div>
            <div class="meta"></div>
          </div>
      </div>
      <div class="amount"></div>
      ${isPending
        ? '<button class="small edit" type="button">Editar</button>'
        :''
      }

      <button class="small toggle" type="button">
        ${isPaid ? "Desfazer pagamento" : "Marcar como paga"}
      </button>

      ${isPending
        ? '<button class="small danger remove" type="button">Excluir</button>'
        : ''
      }

    `;

    li.querySelector(".name").textContent = bill.description;

    const meta = li.querySelector(".meta");

    const dueDateText = bill.dueDate
      ? `Vence em ${formatDate(bill.dueDate)}`
      : "Sem Vencimento";

    meta.textContent =
      `${bill.category || "Geral"} · ${dueDateText}` +
      (bill.recurring ? ` · todo mês (dia ${bill.dueDay ?? "-"})` : "");

      if (isPaid) {
        const paymentStatus = document.createElement("span");
        paymentStatus.className = "payment-status";
        paymentStatus.textContent = bill.paidDate
          ? `✓ Pago em ${formatDate(bill.paidDate)}`
          : "✓ Pago";

        meta.appendChild(paymentStatus);
      }

      if (bill.note) {
        const note = document.createElement("span");

        note.className = "bill-note";
        note.textContent = bill.note;

        meta.appendChild(note);
      }

    li.querySelector(".amount").textContent = formatBRL(bill.amount);

    if (isPending) {
        const editButton = li.querySelector(".edit");

        editButton.addEventListener("click", () => {
            editingBillId = bill.id;

            editDescription.textContent = bill.description;
            editCurrent.textContent =
                `Valor atual: ${formatBRL(bill.amount)}`;

            editAmount.value = bill.amount ?? "";
            editError.hidden = true;

            editModal.showModal();
            editAmount.focus();
            editAmount.select();
        });
    }

    const toggle = li.querySelector(".toggle");

    toggle.id = `payment-toggle-${bill.id}`;

    const action = isPaid ? "Desfazer pagamento" : "Marcar como paga";

    toggle.setAttribute("aria-label", `${action}: ${bill.description}`);

    let paymentUpdate = false;

    if (!isPaid) {
      toggle.setAttribute("aria-haspopup", "dialog");
      toggle.setAttribute("aria-controls", "payment-modal");
    }

    toggle.addEventListener("click", async () => {
      if (toggle.disabled) return;

      if (!isPaid) {
        payingBillId = bill.id;

        paymentDescription.textContent = bill.description;
        paymentAmount.textContent = `Valor: ${formatBRL(bill.amount)}`;
        paymentDueDate.textContent = dueDateText;

        const now = new Date();

        const today = [
          now.getFullYear(),
          String(now.getMonth() + 1).padStart(2, "0"),
          String(now.getDate()).padStart(2, "0")
        ].join("-");

        paymentDate.max = today;
        paymentDate.value = today;

        clearpaymentError();
        paymentConfirm.disabled = false;

        paymentModal.showModal();
        paymentDate.focus();

        return;
      }

      const hadFocus = document.activeElement === toggle;

      toggle.disabled = true;
      toggle.setAttribute("aria-busy", "true");

      try {
        clearFeedback();
        paymentAnnouncementEl.textContent = "";

        if (!paymentUpdate) {
          await api(`/api/bills/${bill.id}/reopen`, {
            method: "PATCH"
          });

          paymentUpdate = true;
        }

        await load();

        paymentAnnouncementEl.textContent =
          `Pagamento de ${bill.description} desfeito.`;

      } catch (err) {
        if (paymentUpdate) {
          toggle.textContent = "Atualizar lista";
          toggle.removeAttribute("aria-label");
          showFeedback(
            "Alteração salva. Clique em Atualizar lista para conferir.",
            "error"
          );
        } else {
          showFeedback(err.message, "error");
        }
      } finally {
        toggle.removeAttribute("aria-busy");
        toggle.disabled = false;

        if (hadFocus && document.activeElement === document.body) {
          const updateToggle = document.getElementById(toggle.id);
          (updateToggle ?? statusFilterEl).focus();
        }
      }
    });

    li.querySelector(".remove")?.addEventListener("click", () => {
      deletingBillId = bill.id;

      deleteDescription.textContent = bill.description;
      deleteAmount.textContent = `Valor: ${formatBRL(bill.amount)}`;

      deleteError.hidden = true;

      deleteModal.showModal();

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

function clearpaymentError() {
  paymentError.hidden = true;
  paymentDate.removeAttribute("aria-invalid");
}

paymentDate.addEventListener("input", clearpaymentError);

paymentDate.addEventListener("invalid", (event) => {
  event.preventDefault();

  if (paymentDate.validity.rangeOverflow) {
    paymentError.textContent =
    "A data de pagamento não pode ser futura.";
  } else if (paymentDate.validity.badInput) {
    paymentError.textContent =
    "Informe uma data válida.";
  } else {
    paymentError.textContent =
    "Informe a data do pagamento.";
  }

  paymentError.hidden = false;
  paymentDate.setAttribute("aria-invalid", "true");
  paymentDate.focus();
});

paymentCancel.addEventListener("click", () => {
    paymentModal.close();
});

paymentClose.addEventListener("click", () => {
  paymentCancel.click();
});

paymentModal.addEventListener("cancel", (event) => {
  if (paymentConfirm.disabled) {
    event.preventDefault();
  }
});

paymentModal.addEventListener("close", () => {
  payingBillId = null;
});

paymentForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (paymentConfirm.disabled || payingBillId == null) return;

  const id = payingBillId;
  const paidDate = paymentDate.value;
  const description = paymentDescription.textContent;

  paymentConfirm.disabled = true;
  paymentCancel.disabled = true;
  paymentClose.disabled = true;
  paymentDate.disabled = true;
  clearpaymentError();
  clearFeedback();
  paymentAnnouncementEl.textContent = "";

  try {
    await api(`/api/bills/${id}/pay?paidDate=${paidDate}`, {
      method: "PATCH"
    });
  } catch (err) {
    paymentError.textContent = err.message;
    paymentError.hidden = false;
    return;
  } finally {
    paymentConfirm.disabled = false;
    paymentCancel.disabled = false;
    paymentClose.disabled = false;
    paymentDate.disabled = false;
  }

  paymentModal.close();
  paymentAnnouncementEl.textContent = `Pagamento de ${description} confirmado.`;

  const row = document.getElementById(`payment-toggle-${id}`)?.closest(".bill");
  row?.querySelectorAll("button").forEach(button => {
    button.disabled = true;
  });

  try {
    await load();
  } catch {
    showFeedback(
      "Pagamento registrado. Recarregue a página para atualizar a lista.",
      "error"
    );
  }
});

deleteCancel.addEventListener("click", () => {
  deleteModal.close();
});

deleteModal.addEventListener("cancel", (event) => {
  if (deleteConfirm.disabled) {
    event.preventDefault();
  }
});

deleteForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (deleteConfirm.disabled || deletingBillId == null) return;

  deleteConfirm.disabled = true;
  deleteCancel.disabled = true;
  deleteError.hidden = true;

  clearFeedback();
  paymentAnnouncementEl.textContent = "";

  try {
    await api(`/api/bills/${deletingBillId}`, {
      method: "DELETE",
    });
  } catch (err) {
    deleteError.textContent = err.message;
    deleteError.hidden = false;
    return;
  } finally {
    deleteConfirm.disabled = false;
    deleteCancel.disabled = false;
  }

  deletingBillId = null;
  deleteModal.close();

  paymentAnnouncementEl.textContent = "Conta excluída.";

  try {
    await load();
  } catch {
    showFeedback(
      "Conta excluída. Recarregue a página para atualizar a lista.",
      "error"
    );
  }
});

editCancel.addEventListener("click", () => {
    editModal.close();
});

editForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (editSave.disabled) return;

    const amount = editAmount.valueAsNumber;

    if (!Number.isFinite(amount)) {
        editError.textContent = "Informe um valor válido.";
        editError.hidden = false;
        return;
    }

    editSave.disabled = true;
    editError.hidden = true;

    try {
        await api(`/api/bills/${editingBillId}/amount`, {
            method: "PATCH",
            body: JSON.stringify({ amount }),
        });

        editModal.close();

        showFeedback("Valor atualizado com sucesso.");
    } catch (err) {
        editError.textContent = err.message;
        editError.hidden = false;
        return;
    } finally {
        editSave.disabled = false;
    }

    try {
        await load();
    } catch (err) {
        showFeedback(
            "Valor salvo, mas não foi possível atualizar a lista.",
            "error"
        );
    }
});

load().catch((err) => showFeedback(err.message, "error"));
