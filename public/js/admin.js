let categoriesCache = [];
let productsCache = [];
let editingCategoryId = null;
let editingProductId = null;

document.addEventListener("DOMContentLoaded", async () => {
    const user = await FS.auth.requireAdmin();
    if (!user) {
        return;
    }

    await loadDashboardStats();
    await loadCategoryManager();
    await loadProductManager();
    await loadOrderManager();
});

function escapeHtml(value) {
    return String(value || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

async function loadDashboardStats() {
    try {
        const result = await FS.api("/api/admin/stats");
        const stats = result.data;

        document.getElementById("totalProducts").textContent = stats.totalProducts;
        document.getElementById("totalCategories").textContent = stats.totalCategories;
        document.getElementById("totalOrders").textContent = stats.totalOrders;
        document.getElementById("totalUsers").textContent = stats.totalUsers;
    } catch (error) {
        console.error(error);
    }
}

async function loadCategoryManager() {
    const container = document.getElementById("adminCategories");
    container.innerHTML = `
        <div class="admin-grid two-col">
            <form id="categoryForm" class="form-card stacked-form">
                <h2 id="categoryFormTitle">Add Category</h2>
                <input type="hidden" id="categoryId" name="id">
                <div class="form-group">
                    <label for="categoryName">Category Name</label>
                    <input type="text" id="categoryName" name="category_name" required>
                </div>
                <div class="form-group">
                    <label for="categoryImage">Image Filename</label>
                    <input type="text" id="categoryImage" name="image" placeholder="placeholder.jpg">
                </div>
                <div class="message" id="categoryMessage" hidden></div>
                <div class="button-row">
                    <button type="submit" class="primary-btn">
                        <i class="fa-solid fa-floppy-disk"></i>
                        Save Category
                    </button>
                    <button type="button" class="ghost-btn" id="cancelCategoryEdit" hidden>Cancel</button>
                </div>
            </form>

            <div class="data-card table-card">
                <table class="admin-table">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Image</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody id="categoryTableBody"></tbody>
                </table>
            </div>
        </div>
    `;

    document.getElementById("categoryForm").addEventListener("submit", saveCategory);
    document.getElementById("cancelCategoryEdit").addEventListener("click", resetCategoryForm);
    await refreshCategories();
}

async function refreshCategories() {
    const result = await FS.api("/api/categories");
    categoriesCache = result.data || [];
    renderCategoryRows();
    renderProductCategoryOptions();
    await loadDashboardStats();
}

function renderCategoryRows() {
    const body = document.getElementById("categoryTableBody");

    if (!categoriesCache.length) {
        body.innerHTML = `
            <tr>
                <td colspan="3" class="empty-cell">No categories found</td>
            </tr>
        `;
        return;
    }

    body.innerHTML = categoriesCache.map((category) => `
        <tr>
            <td>${escapeHtml(category.category_name)}</td>
            <td>${escapeHtml(category.image || "placeholder.jpg")}</td>
            <td>
                <div class="table-actions">
                    <button class="ghost-btn" onclick="editCategory(${category.id})" title="Edit category">
                        <i class="fa-solid fa-pen"></i>
                    </button>
                    <button class="danger-btn" onclick="deleteCategory(${category.id})" title="Delete category">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join("");
}

async function saveCategory(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const payload = Object.fromEntries(new FormData(form).entries());
    const method = editingCategoryId ? "PUT" : "POST";
    const url = editingCategoryId ? `/api/categories/${editingCategoryId}` : "/api/categories";

    try {
        await FS.api(url, {
            method,
            body: payload
        });

        FS.ui.showMessage("#categoryMessage", editingCategoryId ? "Category updated" : "Category added");
        resetCategoryForm();
        await refreshCategories();
        await refreshProducts();
    } catch (error) {
        FS.ui.showMessage("#categoryMessage", error.message, "error");
    }
}

function editCategory(id) {
    const category = categoriesCache.find((item) => item.id === id);
    if (!category) {
        return;
    }

    editingCategoryId = id;
    document.getElementById("categoryFormTitle").textContent = "Edit Category";
    document.getElementById("categoryName").value = category.category_name;
    document.getElementById("categoryImage").value = category.image || "";
    document.getElementById("cancelCategoryEdit").hidden = false;
}

async function deleteCategory(id) {
    if (!confirm("Delete this category? Products in it will remain available.")) {
        return;
    }

    try {
        await FS.api(`/api/categories/${id}`, {
            method: "DELETE"
        });

        await refreshCategories();
        await refreshProducts();
    } catch (error) {
        alert(error.message);
    }
}

function resetCategoryForm() {
    editingCategoryId = null;
    document.getElementById("categoryForm").reset();
    document.getElementById("categoryFormTitle").textContent = "Add Category";
    document.getElementById("cancelCategoryEdit").hidden = true;
}

async function loadProductManager() {
    const container = document.getElementById("adminProducts");
    container.innerHTML = `
        <div class="admin-grid product-admin-grid">
            <form id="productForm" class="form-card stacked-form">
                <h2 id="productFormTitle">Add Product</h2>
                <input type="hidden" id="productId" name="id">
                <input type="hidden" id="existingImage" name="existing_image">

                <div class="form-group">
                    <label for="productName">Product Name</label>
                    <input type="text" id="productName" name="name" required>
                </div>

                <div class="form-row">
                    <div class="form-group">
                        <label for="productPrice">Price</label>
                        <input type="number" id="productPrice" name="price" min="1" step="0.01" required>
                    </div>
                    <div class="form-group">
                        <label for="productStock">Stock</label>
                        <input type="number" id="productStock" name="stock" min="0" step="1" required>
                    </div>
                </div>

                <div class="form-group">
                    <label for="productCategory">Category</label>
                    <select id="productCategory" name="category_id"></select>
                </div>

                <div class="form-group">
                    <label for="productDescription">Description</label>
                    <textarea id="productDescription" name="description" required></textarea>
                </div>

                <div class="form-group">
                    <label for="productImage">Product Image</label>
                    <input type="file" id="productImage" name="image" accept="image/*">
                    <img id="productPreview" class="image-preview" src="/images/placeholder.jpg" alt="Product preview">
                </div>

                <div class="message" id="productMessage" hidden></div>

                <div class="button-row">
                    <button type="submit" class="primary-btn">
                        <i class="fa-solid fa-floppy-disk"></i>
                        Save Product
                    </button>
                    <button type="button" class="ghost-btn" id="cancelProductEdit" hidden>Cancel</button>
                </div>
            </form>

            <div class="data-card table-card">
                <table class="admin-table product-table">
                    <thead>
                        <tr>
                            <th>Product</th>
                            <th>Category</th>
                            <th>Price</th>
                            <th>Stock</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody id="productTableBody"></tbody>
                </table>
            </div>
        </div>
    `;

    renderProductCategoryOptions();
    document.getElementById("productForm").addEventListener("submit", saveProduct);
    document.getElementById("cancelProductEdit").addEventListener("click", resetProductForm);
    document.getElementById("productImage").addEventListener("change", previewSelectedProductImage);
    await refreshProducts();
}

function renderProductCategoryOptions() {
    const select = document.getElementById("productCategory");
    if (!select) {
        return;
    }

    const selected = select.value;
    select.innerHTML = `<option value="">Uncategorized</option>`;
    categoriesCache.forEach((category) => {
        select.innerHTML += `
            <option value="${category.id}">
                ${escapeHtml(category.category_name)}
            </option>
        `;
    });

    if (selected) {
        select.value = selected;
    }
}

async function refreshProducts() {
    const result = await FS.api("/api/products");
    productsCache = result.data || [];
    renderProductRows();
    await loadDashboardStats();
}

function renderProductRows() {
    const body = document.getElementById("productTableBody");
    if (!body) {
        return;
    }

    if (!productsCache.length) {
        body.innerHTML = `
            <tr>
                <td colspan="5" class="empty-cell">No products found</td>
            </tr>
        `;
        return;
    }

    body.innerHTML = productsCache.map((product) => `
        <tr>
            <td>
                <div class="admin-product-cell">
                    <img src="${FS.ui.imagePath(product.image)}" alt="${escapeHtml(product.name)}">
                    <div>
                        <strong>${escapeHtml(product.name)}</strong>
                        <p>${escapeHtml((product.description || "").slice(0, 80))}</p>
                    </div>
                </div>
            </td>
            <td>${escapeHtml(product.category_name || "Uncategorized")}</td>
            <td>${FS.ui.formatCurrency(product.price)}</td>
            <td>${product.stock}</td>
            <td>
                <div class="table-actions">
                    <button class="ghost-btn" onclick="editProduct(${product.id})" title="Edit product">
                        <i class="fa-solid fa-pen"></i>
                    </button>
                    <button class="danger-btn" onclick="deleteProduct(${product.id})" title="Delete product">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join("");
}

async function saveProduct(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);
    const method = editingProductId ? "PUT" : "POST";
    const url = editingProductId ? `/api/products/${editingProductId}` : "/api/products";

    try {
        await FS.api(url, {
            method,
            body: formData
        });

        FS.ui.showMessage("#productMessage", editingProductId ? "Product updated" : "Product added");
        resetProductForm();
        await refreshProducts();
    } catch (error) {
        FS.ui.showMessage("#productMessage", error.message, "error");
    }
}

function editProduct(id) {
    const product = productsCache.find((item) => item.id === id);
    if (!product) {
        return;
    }

    editingProductId = id;
    document.getElementById("productFormTitle").textContent = "Edit Product";
    document.getElementById("productName").value = product.name;
    document.getElementById("productPrice").value = product.price;
    document.getElementById("productStock").value = product.stock;
    document.getElementById("productCategory").value = product.category_id || "";
    document.getElementById("productDescription").value = product.description || "";
    document.getElementById("existingImage").value = product.image || "";
    document.getElementById("productPreview").src = FS.ui.imagePath(product.image);
    document.getElementById("cancelProductEdit").hidden = false;
}

async function deleteProduct(id) {
    if (!confirm("Delete this product?")) {
        return;
    }

    try {
        await FS.api(`/api/products/${id}`, {
            method: "DELETE"
        });

        await refreshProducts();
    } catch (error) {
        alert(error.message);
    }
}

function resetProductForm() {
    editingProductId = null;
    document.getElementById("productForm").reset();
    document.getElementById("existingImage").value = "";
    document.getElementById("productFormTitle").textContent = "Add Product";
    document.getElementById("productPreview").src = "/images/placeholder.jpg";
    document.getElementById("cancelProductEdit").hidden = true;
}

function previewSelectedProductImage(event) {
    const file = event.target.files[0];
    const preview = document.getElementById("productPreview");

    if (!file) {
        preview.src = document.getElementById("existingImage").value
            ? FS.ui.imagePath(document.getElementById("existingImage").value)
            : "/images/placeholder.jpg";
        return;
    }

    preview.src = URL.createObjectURL(file);
}

async function loadOrderManager() {
    const container = document.getElementById("adminOrders");
    container.innerHTML = `
        <div class="data-card table-card">
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>#</th>
                        <th>Customer</th>
                        <th>Date</th>
                        <th>Items</th>
                        <th>Total</th>
                        <th>Status</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody id="orderTableBody"></tbody>
            </table>
        </div>
    `;

    await refreshOrders();
}

async function refreshOrders() {
    try {
        const result = await FS.api("/api/orders/admin");
        renderOrderRows(result.data || []);
    } catch (error) {
        console.error(error);
    }
}

function renderOrderRows(orders) {
    const body = document.getElementById("orderTableBody");
    if (!body) return;

    if (!orders.length) {
        body.innerHTML = `<tr><td colspan="7" class="empty-cell">No orders found</td></tr>`;
        return;
    }

    body.innerHTML = orders.map((order) => `
        <tr>
            <td>#${order.id}</td>
            <td>
                <strong>${escapeHtml(order.user_name)}</strong>
                <p style="color:#657266;font-size:13px">${escapeHtml(order.customer_email || order.user_email)}</p>
            </td>
            <td>${new Date(order.order_date).toLocaleDateString()}</td>
            <td>${(order.items || []).length} item(s)</td>
            <td>${FS.ui.formatCurrency(order.total_amount)}</td>
            <td>
                <span class="order-status-badge status-${(order.status || "").toLowerCase()}">
                    ${escapeHtml(order.status)}
                </span>
            </td>
            <td>
                <select class="status-select" onchange="updateOrderStatus(${order.id}, this.value)">
                    ${["Pending","Confirmed","Delivered","Cancelled"].map((s) =>
                        `<option value="${s}" ${s === order.status ? "selected" : ""}>${s}</option>`
                    ).join("")}
                </select>
            </td>
        </tr>
    `).join("");
}

async function updateOrderStatus(id, status) {
    try {
        await FS.api(`/api/orders/${id}/status`, { method: "PUT", body: { status } });
        await refreshOrders();
        await loadDashboardStats();
    } catch (error) {
        alert(error.message);
    }
}
