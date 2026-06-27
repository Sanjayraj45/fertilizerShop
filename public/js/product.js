const params = new URLSearchParams(window.location.search);
const id = params.get("id");
let currentProduct = null;

document.addEventListener("DOMContentLoaded", async () => {
    if (!id) {
        showProductError("Product not found");
        return;
    }

    await loadProductDetails();
});

async function loadProductDetails() {
    try {
        const result = await FS.api(`/api/products/${id}`);
        currentProduct = result.data;
        renderProductDetails(currentProduct);
        await loadRelatedProducts(currentProduct.id);
    } catch (error) {
        showProductError(error.message);
    }
}

function renderProductDetails(product) {
    document.getElementById("productImage").src = FS.ui.imagePath(product.image);
    document.getElementById("productName").textContent = product.name;
    document.getElementById("productCategory").textContent = `Category : ${product.category_name || "Uncategorized"}`;
    document.getElementById("productDescription").textContent = product.description || "";
    document.getElementById("productPrice").textContent = FS.ui.formatCurrency(product.price);
    document.getElementById("productStock").textContent = `Stock : ${product.stock}`;

    const quantity = document.getElementById("quantity");
    quantity.max = Math.max(Number(product.stock), 1);
    quantity.disabled = Number(product.stock) <= 0;

    const button = document.getElementById("addCartBtn");
    button.disabled = Number(product.stock) <= 0;
    button.addEventListener("click", addCurrentProductToCart);
}

async function loadRelatedProducts(productId) {
    const result = await FS.api(`/api/products/${productId}/related`);
    const related = result.data || [];
    const container = document.getElementById("relatedProducts");

    if (!related.length) {
        container.innerHTML = `<p class="empty-state">No related products found</p>`;
        return;
    }

    container.innerHTML = related.map((product) => createProductCard(product)).join("");
}

async function addCurrentProductToCart() {
    const quantity = Number(document.getElementById("quantity").value || 1);

    try {
        await FS.api("/api/cart", {
            method: "POST",
            body: {
                productId: currentProduct.id,
                quantity
            }
        });

        FS.ui.showMessage("#productMessage", "Product added to cart");
    } catch (error) {
        if (error.message === "Authentication required") {
            const redirect = encodeURIComponent(window.location.pathname + window.location.search);
            window.location.href = `/login.html?redirect=${redirect}`;
            return;
        }

        FS.ui.showMessage("#productMessage", error.message, "error");
    }
}

function showProductError(message) {
    document.querySelector(".product-details").innerHTML = `
        <div class="empty-state">${message}</div>
    `;
}
