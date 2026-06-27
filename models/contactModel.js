const db = require("../config/db");

const database = () => db.promise();

async function createMessage(message) {
    const [result] = await database().query(
        `
            INSERT INTO contact_messages
                (name, email, subject, message)
            VALUES (?, ?, ?, ?)
        `,
        [message.name, message.email, message.subject, message.message]
    );

    return getMessageById(result.insertId);
}

async function getMessageById(id) {
    const [rows] = await database().query(
        "SELECT * FROM contact_messages WHERE id = ? LIMIT 1",
        [id]
    );

    return rows[0] || null;
}

async function getMessages() {
    const [rows] = await database().query(
        "SELECT * FROM contact_messages ORDER BY created_at DESC"
    );

    return rows;
}

module.exports = {
    createMessage,
    getMessages
};
