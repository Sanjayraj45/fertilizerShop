const db = require("../config/db");

const database = () => db.promise();

async function getDashboardStats() {
    const [[products], [categories], [orders], [users]] = await Promise.all([
        database().query("SELECT COUNT(*) AS total FROM products"),
        database().query("SELECT COUNT(*) AS total FROM categories"),
        database().query("SELECT COUNT(*) AS total FROM orders"),
        database().query("SELECT COUNT(*) AS total FROM users")
    ]);

    return {
        totalProducts: products[0].total,
        totalCategories: categories[0].total,
        totalOrders: orders[0].total,
        totalUsers: users[0].total
    };
}

module.exports = {
    getDashboardStats
};
