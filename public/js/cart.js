document.addEventListener("DOMContentLoaded", async () => {
    const user = await FS.auth.requireAuth();
    if (!user) {
        return;
    }

    document.getElementById("emptyCartBtn").addEventListener("click", emptyCart);
    await loadCart();
});

async function loadCart() {
    try {
        const result = await FS.api("/api/cart");
        renderCart(result.data);
    } catch (error) {
        alert(error.message);
    }
}

function renderCart(cart) {
    const body = document.getElementById("cartItems");
    const checkoutLink = document.getElementById("checkoutLink");

    document.getElementById("summaryQuantity").textContent = cart.totalQuantity;
    document.getElementById("summaryTotal").textContent = FS.ui.formatCurrency(cart.totalAmount);
    checkoutLink.classList.toggle("disabled-link", cart.items.length === 0);

    if (!cart.items.length) {
        body.innerHTML = `
            <tr>
                <td colspan="5" class="empty-cell">Your cart is empty</td>
            </tr>
        `;
        return;
    }

    body.innerHTML = cart.items.map((item) => `
        <tr>
            <td>
                <div class="admin-product-cell">
                    <img src="${FS.ui.imagePath(item.image)}" alt="${item.name}">
                    <div>
                        <strong>${item.name}</strong>
                        <p>${item.category_name || "Uncategorized"}</p>
                    </div>
                </div>
            </td>
            <td>${FS.ui.formatCurrency(item.price)}</td>
            <td>
                <input class="qty-input" type="number" min="1" max="${item.stock}" value="${item.quantity}"
                    onchange="updateCartQuantity(${item.id}, this.value)">
            </td>
            <td>${FS.ui.formatCurrency(item.line_total)}</td>
            <td>
                <button class="danger-btn" onclick="removeCartItem(${item.id})" title="Remove item">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join("");
}

async function updateCartQuantity(id, quantity) {
    try {
        const result = await FS.api(`/api/cart/${id}`, {
            method: "PUT",
            body: { quantity: Number(quantity) }
        });

        renderCart(result.data);
    } catch (error) {
        alert(error.message);
        await loadCart();
    }
}

async function removeCartItem(id) {
    try {
        const result = await FS.api(`/api/cart/${id}`, {
            method: "DELETE"
        });

        renderCart(result.data);
    } catch (error) {
        alert(error.message);
    }
}

async function emptyCart() {
    if (!confirm("Empty your cart?")) {
        return;
    }

    try {
        const result = await FS.api("/api/cart/clear", {
            method: "DELETE"
        });

        renderCart(result.data);
    } catch (error) {
        alert(error.message);
    }
}
