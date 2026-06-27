function createProductCard(product) {
    const stockLabel = Number(product.stock) > 0 ? "In Stock" : "Out of Stock";
    const disabled = Number(product.stock) > 0 ? "" : "disabled";

    return `
        <div class="product-card"
            onclick="window.location.href='product.html?id=${product.id}'">

            <span class="badge ${Number(product.stock) > 0 ? "success" : ""}">
                ${stockLabel}
            </span>

            <img src="${FS.ui.imagePath(product.image)}" alt="${product.name}">

            <div class="product-info">

                <h3>${product.name}</h3>

                <p class="brand">
                    Category : ${product.category_name || "Uncategorized"}
                </p>

                <p class="product-description">
                    ${product.description || ""}
                </p>

                <div class="price">

                    <span class="new-price">
                        ${FS.ui.formatCurrency(product.price)}
                    </span>

                </div>

                <p class="stock-line">
                    Stock : ${product.stock}
                </p>

                <button ${disabled}
                    onclick="event.stopPropagation(); addToCart(${product.id})">

                    <i class="fa-solid fa-cart-shopping"></i>

                    Add to Cart

                </button>

            </div>

        </div>
    `;
}

async function addToCart(id) {
    try {
        await FS.api("/api/cart", {
            method: "POST",
            body: {
                productId: id,
                quantity: 1
            }
        });

        alert("Product added to cart");
    } catch (error) {
        if (error.message === "Authentication required") {
            const redirect = encodeURIComponent(window.location.pathname + window.location.search);
            window.location.href = `/login.html?redirect=${redirect}`;
            return;
        }

        alert(error.message);
    }
}
