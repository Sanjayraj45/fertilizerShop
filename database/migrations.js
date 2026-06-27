const bcrypt = require("bcrypt");
const db = require("../config/db");

const database = () => db.promise();

async function hasColumn(tableName, columnName) {
    const [rows] = await database().query(
        `
            SELECT COLUMN_NAME
            FROM INFORMATION_SCHEMA.COLUMNS
            WHERE TABLE_SCHEMA = DATABASE()
            AND TABLE_NAME = ?
            AND COLUMN_NAME = ?
        `,
        [tableName, columnName]
    );

    return rows.length > 0;
}

async function addColumnIfMissing(tableName, columnName, definition) {
    if (await hasColumn(tableName, columnName)) {
        return;
    }

    await database().query(`ALTER TABLE ${tableName} ADD COLUMN ${definition}`);
}

async function ensureProfileColumns() {
    await addColumnIfMissing("users", "phone", "phone VARCHAR(30)");
    await addColumnIfMissing("users", "address", "address VARCHAR(255)");
    await addColumnIfMissing("users", "city", "city VARCHAR(100)");
    await addColumnIfMissing("users", "postal_code", "postal_code VARCHAR(20)");
    await addColumnIfMissing(
        "users",
        "updated_at",
        "updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP"
    );
}

async function ensureCheckoutColumns() {
    await addColumnIfMissing("orders", "customer_name", "customer_name VARCHAR(100)");
    await addColumnIfMissing("orders", "customer_email", "customer_email VARCHAR(120)");
    await addColumnIfMissing("orders", "customer_phone", "customer_phone VARCHAR(30)");
    await addColumnIfMissing("orders", "shipping_address", "shipping_address VARCHAR(255)");
    await addColumnIfMissing("orders", "city", "city VARCHAR(100)");
    await addColumnIfMissing("orders", "postal_code", "postal_code VARCHAR(20)");
    await addColumnIfMissing("orders", "notes", "notes TEXT");
    await addColumnIfMissing(
        "orders",
        "updated_at",
        "updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP"
    );
}

async function ensureAdminUser() {
    const [admins] = await database().query(
        "SELECT id FROM users WHERE role = 'admin' LIMIT 1"
    );

    if (admins.length > 0) {
        return;
    }

    const name = process.env.ADMIN_NAME || "Store Admin";
    const email = process.env.ADMIN_EMAIL || "admin@fertilizershop.com";
    const password = process.env.ADMIN_PASSWORD || "admin12345";
    const passwordHash = await bcrypt.hash(password, 10);

    await database().query(
        "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, 'admin')",
        [name, email, passwordHash]
    );

    console.log(`Default admin created: ${email}`);
}

async function runMigrations() {
    try {
        await ensureProfileColumns();
        await ensureCheckoutColumns();
        await ensureAdminUser();
    } catch (error) {
        console.log("Database migrations skipped");
        console.log(error.message);
    }
}

module.exports = runMigrations;
