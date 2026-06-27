const db = require("../config/db");

const database = () => db.promise();

async function getAllCategories() {
    const [rows] = await database().query(
        `
            SELECT
                id,
                category_name,
                image
            FROM categories
            ORDER BY category_name ASC
        `
    );

    return rows;
}

async function getCategoryById(id) {
    const [rows] = await database().query(
        `
            SELECT
                id,
                category_name,
                image
            FROM categories
            WHERE id = ?
            LIMIT 1
        `,
        [id]
    );

    return rows[0] || null;
}

async function createCategory(category) {
    const [result] = await database().query(
        `
            INSERT INTO categories (category_name, image)
            VALUES (?, ?)
        `,
        [category.category_name, category.image || "placeholder.jpg"]
    );

    return getCategoryById(result.insertId);
}

async function updateCategory(id, category) {
    await database().query(
        `
            UPDATE categories
            SET category_name = ?,
                image = ?
            WHERE id = ?
        `,
        [category.category_name, category.image || "placeholder.jpg", id]
    );

    return getCategoryById(id);
}

async function deleteCategory(id) {
    const [result] = await database().query(
        "DELETE FROM categories WHERE id = ?",
        [id]
    );

    return result.affectedRows > 0;
}

async function countCategories() {
    const [rows] = await database().query("SELECT COUNT(*) AS total FROM categories");
    return rows[0].total;
}

module.exports = {
    getAllCategories,
    getCategoryById,
    createCategory,
    updateCategory,
    deleteCategory,
    countCategories
};
