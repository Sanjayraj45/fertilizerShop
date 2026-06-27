const db = require("../config/db");

const database = () => db.promise();

function publicColumns() {
    return `
        id,
        name,
        email,
        role,
        phone,
        address,
        city,
        postal_code,
        created_at
    `;
}

async function createUser(user) {
    const [result] = await database().query(
        `
            INSERT INTO users (name, email, password, role)
            VALUES (?, ?, ?, ?)
        `,
        [user.name, user.email, user.passwordHash, user.role || "customer"]
    );

    return findById(result.insertId);
}

async function findByEmail(email) {
    const [rows] = await database().query(
        "SELECT * FROM users WHERE email = ? LIMIT 1",
        [email]
    );

    return rows[0] || null;
}

async function findById(id) {
    const [rows] = await database().query(
        `SELECT ${publicColumns()} FROM users WHERE id = ? LIMIT 1`,
        [id]
    );

    return rows[0] || null;
}

async function findByIdWithPassword(id) {
    const [rows] = await database().query(
        "SELECT * FROM users WHERE id = ? LIMIT 1",
        [id]
    );

    return rows[0] || null;
}

async function updateProfile(id, profile) {
    await database().query(
        `
            UPDATE users
            SET name = ?,
                email = ?,
                phone = ?,
                address = ?,
                city = ?,
                postal_code = ?
            WHERE id = ?
        `,
        [
            profile.name,
            profile.email,
            profile.phone || null,
            profile.address || null,
            profile.city || null,
            profile.postal_code || null,
            id
        ]
    );

    return findById(id);
}

async function updatePassword(id, passwordHash) {
    await database().query(
        "UPDATE users SET password = ? WHERE id = ?",
        [passwordHash, id]
    );
}

async function countUsers() {
    const [rows] = await database().query("SELECT COUNT(*) AS total FROM users");
    return rows[0].total;
}

module.exports = {
    createUser,
    findByEmail,
    findById,
    findByIdWithPassword,
    updateProfile,
    updatePassword,
    countUsers
};
