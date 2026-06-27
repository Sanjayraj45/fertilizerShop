document.addEventListener("DOMContentLoaded", async () => {
    const user = await FS.auth.requireAuth();
    if (!user) return;

    fillUserDefaults(user);
    await loadCheckoutSummary();

    document.getElementById("checkoutForm").addEventListener("submit", placeOrder);
});

function fillUserDefaults(user) {
    const set = (id, val) => { const el = document.getElementById(id); if (el) el.value = val || ""; };
    set("customer_name", user.name);
    set("customer_email", user.email);
    set("customer_phone", user.phone);
    set("city", user.city);
    set("shipping_address", user.address);
    set("postal_code", user.postal_code);
}

async function loadCheckoutSummary() {
    try {
        const result = await FS.api("/api/cart");
        const cart = result.data;

        if (!cart.items.length) {
            window.location.href = "/cart.html";
            return;
        }

        document.getElementById("checkoutTotal").textContent = FS.ui.formatCurrency(cart.totalAmount);
        document.getElementById("checkoutItems").innerHTML = cart.items.map((item) => `
            <div class="summary-line">
                <span>${item.name} × ${item.quantity}</span>
                <strong>${FS.ui.formatCurrency(item.line_total)}</strong>
            </div>
        `).join("");
    } catch (error) {
        window.location.href = "/cart.html";
    }
}

async function placeOrder(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const payload = Object.fromEntries(new FormData(form).entries());
    const btn = form.querySelector("button[type=submit]");
    btn.disabled = true;

    try {
        const result = await FS.api("/api/orders", { method: "POST", body: payload });
        FS.ui.showMessage("#checkoutMessage", `Order #${result.data.id} placed successfully!`);
        setTimeout(() => { window.location.href = "/orders.html"; }, 1500);
    } catch (error) {
        FS.ui.showMessage("#checkoutMessage", error.message, "error");
        btn.disabled = false;
    }
}
