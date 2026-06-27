const db = require("../config/db");

const database = () => db.promise();

async function placeOrder(userId, checkout) {
    const connection = await database().getConnection();

    try {
        await connection.beginTransaction();

        const [items] = await connection.query(
            `
                SELECT
                    cart.product_id,
                    cart.quantity,
                    products.name,
                    products.price,
                    products.stock
                FROM cart
                INNER JOIN products
                ON cart.product_id = products.id
                WHERE cart.user_id = ?
                FOR UPDATE
            `,
            [userId]
        );

        if (!items.length) {
            await connection.rollback();
            return { error: "Your cart is empty" };
        }

        for (const item of items) {
            if (Number(item.quantity) > Number(item.stock)) {
                await connection.rollback();
                return { error: `${item.name} has only ${item.stock} item(s) available` };
            }
        }

        const totalAmount = items.reduce(
            (sum, item) => sum + Number(item.price) * Number(item.quantity),
            0
        );

        const [orderResult] = await connection.query(
            `
                INSERT INTO orders
                    (
                        user_id,
                        total_amount,
                        status,
                        customer_name,
                        customer_email,
                        customer_phone,
                        shipping_address,
                        city,
                        postal_code,
                        notes
                    )
                VALUES (?, ?, 'Pending', ?, ?, ?, ?, ?, ?, ?)
            `,
            [
                userId,
                totalAmount,
                checkout.customer_name,
                checkout.customer_email,
                checkout.customer_phone,
                checkout.shipping_address,
                checkout.city,
                checkout.postal_code,
                checkout.notes || null
            ]
        );

        const orderId = orderResult.insertId;

        for (const item of items) {
            await connection.query(
                `
                    INSERT INTO order_items
                        (order_id, product_id, quantity, price)
                    VALUES (?, ?, ?, ?)
                `,
                [orderId, item.product_id, item.quantity, item.price]
            );

            await connection.query(
                "UPDATE products SET stock = stock - ? WHERE id = ?",
                [item.quantity, item.product_id]
            );
        }

        await connection.query("DELETE FROM cart WHERE user_id = ?", [userId]);
        await connection.commit();

        return getOrderById(orderId, userId);
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
}

async function getOrderById(orderId, userId = null) {
    const values = [orderId];
    let userClause = "";

    if (userId) {
        userClause = "AND orders.user_id = ?";
        values.push(userId);
    }

    const [orders] = await database().query(
        `
            SELECT
                orders.*,
                users.name AS user_name,
                users.email AS user_email
            FROM orders
            INNER JOIN users
            ON orders.user_id = users.id
            WHERE orders.id = ?
            ${userClause}
            LIMIT 1
        `,
        values
    );

    if (!orders[0]) {
        return null;
    }

    const [items] = await database().query(
        `
            SELECT
                order_items.*,
                products.name,
                products.image
            FROM order_items
            LEFT JOIN products
            ON order_items.product_id = products.id
            WHERE order_items.order_id = ?
        `,
        [orderId]
    );

    return {
        ...orders[0],
        items
    };
}

async function attachItems(orders) {
    if (!orders.length) {
        return [];
    }

    const orderIds = orders.map((order) => order.id);
    const placeholders = orderIds.map(() => "?").join(",");

    const [items] = await database().query(
        `
            SELECT
                order_items.*,
                products.name,
                products.image
            FROM order_items
            LEFT JOIN products
            ON order_items.product_id = products.id
            WHERE order_items.order_id IN (${placeholders})
            ORDER BY order_items.id ASC
        `,
        orderIds
    );

    return orders.map((order) => ({
        ...order,
        items: items.filter((item) => item.order_id === order.id)
    }));
}

async function getOrdersByUser(userId) {
    const [orders] = await database().query(
        `
            SELECT *
            FROM orders
            WHERE user_id = ?
            ORDER BY order_date DESC
        `,
        [userId]
    );

    return attachItems(orders);
}

async function getAllOrders() {
    const [orders] = await database().query(
        `
            SELECT
                orders.*,
                users.name AS user_name,
                users.email AS user_email
            FROM orders
            INNER JOIN users
            ON orders.user_id = users.id
            ORDER BY order_date DESC
        `
    );

    return attachItems(orders);
}

async function updateOrderStatus(orderId, status) {
    const [result] = await database().query(
        "UPDATE orders SET status = ? WHERE id = ?",
        [status, orderId]
    );

    if (result.affectedRows === 0) {
        return null;
    }

    return getOrderById(orderId);
}

module.exports = {
    placeOrder,
    getOrderById,
    getOrdersByUser,
    getAllOrders,
    updateOrderStatus
};
