let allProducts = [];
let allCategories = [];

document.addEventListener("DOMContentLoaded", async () => {
    allCategories = await loadCategories();
    renderCategoryFilter(allCategories);

    allProducts = await getProducts();

    const params = new URLSearchParams(window.location.search);
    const selectedCategory = params.get("category");

    if (selectedCategory) {
        document.getElementById("categoryFilter").value = selectedCategory;
    }

    applyProductFilters();

    ["searchInput", "categoryFilter", "stockFilter", "sortProducts", "priceFilter"].forEach((id) => {
        document.getElementById(id).addEventListener("input", applyProductFilters);
        document.getElementById(id).addEventListener("change", applyProductFilters);
    });
});

async function loadCategories() {
    try {
        const result = await FS.api("/api/categories");
        return result.data || [];
    } catch (error) {
        console.error(error);
        return [];
    }
}

function renderCategoryFilter(categories) {
    const filter = document.getElementById("categoryFilter");
    filter.innerHTML = `<option value="">All Categories</option>`;

    categories.forEach((category) => {
        filter.innerHTML += `
            <option value="${category.category_name}">
                ${category.category_name}
            </option>
        `;
    });
}

function applyProductFilters() {
    const keyword = document
        .getElementById("searchInput")
        .value
        .toLowerCase();

    const category = document
        .getElementById("categoryFilter")
        .value;

    const stock = document
        .getElementById("stockFilter")
        .value;

    const sort = document
        .getElementById("sortProducts")
        .value;

    const price = document
        .getElementById("priceFilter")
        .value;

    let products = [...allProducts];

    if (category) {
        products = products.filter((product) => product.category_name === category);
    }

    if (stock === "in") {
        products = products.filter((product) => Number(product.stock) > 0);
    }

    if (stock === "out") {
        products = products.filter((product) => Number(product.stock) <= 0);
    }

    if (price === "below500") {
        products = products.filter((product) => Number(product.price) < 500);
    }

    if (price === "500to700") {
        products = products.filter((product) => Number(product.price) >= 500 && Number(product.price) <= 700);
    }

    if (price === "above700") {
        products = products.filter((product) => Number(product.price) > 700);
    }

    if (keyword) {
        products = products.filter((product) => {
            const haystack = `${product.name} ${product.description || ""} ${product.category_name || ""}`.toLowerCase();
            return haystack.includes(keyword);
        });
    }

    if (sort === "low") {
        products.sort((a, b) => Number(a.price) - Number(b.price));
    }

    if (sort === "high") {
        products.sort((a, b) => Number(b.price) - Number(a.price));
    }

    displayProducts(products);
}

function displayProducts(products) {
    const container = document.getElementById("product-container");

    container.innerHTML = "";

    if (products.length === 0) {
        container.innerHTML = `
            <h2 class="empty-state">
                No products found
            </h2>
        `;

        return;
    }

    products.forEach((product) => {
        container.innerHTML += createProductCard(product);
    });
}
