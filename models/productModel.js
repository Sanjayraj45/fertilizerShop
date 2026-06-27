const db = require("../config/db");

const database = () => db.promise();

function productSelect() {
    return `
        SELECT
            products.id,
            products.name,
            products.description,
            products.price,
            products.stock,
            products.image,
            products.category_id,
            products.created_at,
            categories.category_name
        FROM products
        LEFT JOIN categories
        ON products.category_id = categories.id
    `;
}

function buildProductFilters(filters = {}) {
    const where = [];
    const values = [];

    if (filters.search) {
        where.push("(products.name LIKE ? OR products.description LIKE ? OR categories.category_name LIKE ?)");
        const keyword = `%${filters.search}%`;
        values.push(keyword, keyword, keyword);
    }

    if (filters.category) {
        where.push("categories.category_name = ?");
        values.push(filters.category);
    }

    if (filters.categoryId) {
        where.push("products.category_id = ?");
        values.push(filters.categoryId);
    }

    if (filters.stock === "in") {
        where.push("products.stock > 0");
    }

    if (filters.stock === "out") {
        where.push("products.stock <= 0");
    }

    if (filters.minPrice) {
        where.push("products.price >= ?");
        values.push(filters.minPrice);
    }

    if (filters.maxPrice) {
        where.push("products.price <= ?");
        values.push(filters.maxPrice);
    }

    return {
        clause: where.length ? `WHERE ${where.join(" AND ")}` : "",
        values
    };
}

function buildSort(sort) {
    if (sort === "low") {
        return "ORDER BY products.price ASC";
    }

    if (sort === "high") {
        return "ORDER BY products.price DESC";
    }

    return "ORDER BY products.created_at DESC, products.id DESC";
}

async function getAllProducts(filters = {}) {
    const { clause, values } = buildProductFilters(filters);
    const sql = `
        ${productSelect()}
        ${clause}
        ${buildSort(filters.sort)}
    `;

    const [rows] = await database().query(sql, values);
    return rows;
}

async function getProductById(id) {
    const [rows] = await database().query(
        `
            ${productSelect()}
            WHERE products.id = ?
            LIMIT 1
        `,
        [id]
    );

    return rows[0] || null;
}

async function getRelatedProducts(productId, categoryId) {
    if (!categoryId) {
        return [];
    }

    const [rows] = await database().query(
        `
            ${productSelect()}
            WHERE products.category_id = ?
            AND products.id <> ?
            ORDER BY products.created_at DESC
            LIMIT 4
        `,
        [categoryId, productId]
    );

    return rows;
}

async function createProduct(product) {
    const [result] = await database().query(
        `
            INSERT INTO products
                (name, description, price, stock, image, category_id)
            VALUES (?, ?, ?, ?, ?, ?)
        `,
        [
            product.name,
            product.description || null,
            product.price,
            product.stock,
            product.image || "placeholder.jpg",
            product.category_id || null
        ]
    );

    return getProductById(result.insertId);
}

async function updateProduct(id, product) {
    await database().query(
        `
            UPDATE products
            SET name = ?,
                description = ?,
                price = ?,
                stock = ?,
                image = ?,
                category_id = ?
            WHERE id = ?
        `,
        [
            product.name,
            product.description || null,
            product.price,
            product.stock,
            product.image || "placeholder.jpg",
            product.category_id || null,
            id
        ]
    );

    return getProductById(id);
}

async function deleteProduct(id) {
    const [result] = await database().query(
        "DELETE FROM products WHERE id = ?",
        [id]
    );

    return result.affectedRows > 0;
}

async function countProducts() {
    const [rows] = await database().query("SELECT COUNT(*) AS total FROM products");
    return rows[0].total;
}

module.exports = {
    getAllProducts,
    getProductById,
    getRelatedProducts,
    createProduct,
    updateProduct,
    deleteProduct,
    countProducts
};
