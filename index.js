let store = JSON.parse(localStorage.getItem("expenseStore")) || {};
const monthPicker = document.getElementById("monthPicker");
const today = new Date();

monthPicker.value = today.toISOString().slice(0,7);
document.getElementById("date").value = today.toISOString().split("T")[0];

function getMonthData() {
    const m = monthPicker.value;
    if (!store[m]) store[m] = { allowance: 0, expenses: [] };
    return store[m];
}

function setAllowance() {
    const m = getMonthData();
    const v = Number(allowanceInput.value);
    if (v > 0) {
        m.allowance = v;
        save();
    }
}

function addExpense() {
    const m = getMonthData();
    const amount = Number(document.getElementById("amount").value);
    if (amount <= 0) return;

    m.expenses.push({
        amount,
        category: category.value,
        date: date.value,
        notes: notes.value
    });

    document.getElementById("amount").value = "";
    document.getElementById("notes").value = "";
    save();
}

function save() {
    localStorage.setItem("expenseStore", JSON.stringify(store));
    render();
}

function render() {
    const m = getMonthData();
    allowance.innerText = m.allowance;

    const totalSpent = m.expenses.reduce((s,e)=>s+e.amount,0);
    const remaining = m.allowance - totalSpent;

    const [y,mo] = monthPicker.value.split("-");
    const daysInMonth = new Date(y,mo,0).getDate();
    const todayDate = new Date().getDate();
    const remainingDays = daysInMonth - todayDate + 1;

    const dailyBudget = remainingDays > 0 ? (remaining/remainingDays).toFixed(2) : 0;
    const forecastVal = (remaining - (totalSpent / todayDate) * remainingDays).toFixed(2);

    spent.innerText = totalSpent;
    remaining.innerText = remaining;
    dailyBudget.innerText = dailyBudget;

    forecast.className = forecastVal >= 0 ? "safe" : "danger";
    forecast.innerText = forecastVal >= 0 ? `Safe (+${forecastVal})` : `Risk (${forecastVal})`;

    expenseTable.innerHTML = "";
    const cat = {};

    m.expenses.forEach(e=>{
        expenseTable.innerHTML += `
        <tr>
            <td>${e.date}</td>
            <td>${e.category}</td>
            <td>${e.amount}</td>
            <td>${e.notes || "-"}</td>
        </tr>`;
        cat[e.category] = (cat[e.category] || 0) + e.amount;
    });

    categorySummary.innerHTML = "";
    for (let c in cat) {
        categorySummary.innerHTML += `<div><span>${c}</span><strong>₹${cat[c]}</strong></div>`;
    }
}

monthPicker.addEventListener("change", render);
render();