document.addEventListener("DOMContentLoaded", async () => {
    const user = await FS.auth.requireAuth();
    if (!user) return;

    try {
        const result = await FS.api("/api/orders");
        renderOrders(result.data);
    } catch (error) {
        document.getElementById("ordersContainer").innerHTML = `<p class="empty-state">${error.message}</p>`;
    }
});

const STATUS_CLASS = { Pending: "badge", Confirmed: "badge success", Delivered: "badge success", Cancelled: "badge" };

function renderOrders(orders) {
    const container = document.getElementById("ordersContainer");

    if (!orders.length) {
        container.innerHTML = `
            <div class="data-card empty-cell">
                <p>You have no orders yet. <a href="/products.html">Start shopping</a></p>
            </div>`;
        return;
    }

    container.innerHTML = orders.map((order) => `
        <div class="data-card order-card">
            <div class="order-header">
                <div>
                    <strong>Order #${order.id}</strong>
                    <span class="order-date">${new Date(order.order_date).toLocaleDateString()}</span>
                </div>
                <span class="${STATUS_CLASS[order.status] || "badge"}">${order.status}</span>
            </div>

            <table class="admin-table">
                <thead>
                    <tr>
                        <th>Product</th>
                        <th>Qty</th>
                        <th>Price</th>
                        <th>Total</th>
                    </tr>
                </thead>
                <tbody>
                    ${(order.items || []).map((item) => `
                        <tr>
                            <td>${item.name || "Product removed"}</td>
                            <td>${item.quantity}</td>
                            <td>${FS.ui.formatCurrency(item.price)}</td>
                            <td>${FS.ui.formatCurrency(item.price * item.quantity)}</td>
                        </tr>
                    `).join("")}
                </tbody>
            </table>

            <div class="order-footer">
                <span>Shipping to: ${order.shipping_address || ""}, ${order.city || ""}</span>
                <strong>Total: ${FS.ui.formatCurrency(order.total_amount)}</strong>
            </div>
        </div>
    `).join("");
}
