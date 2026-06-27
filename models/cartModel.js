const db = require("../config/db");
const Product = require("./productModel");

const database = () => db.promise();

async function getCartItems(userId) {
    const [rows] = await database().query(
        `
            SELECT
                cart.id,
                cart.product_id,
                cart.quantity,
                products.name,
                products.price,
                products.stock,
                products.image,
                products.category_id,
                categories.category_name,
                (cart.quantity * products.price) AS line_total
            FROM cart
            INNER JOIN products
            ON cart.product_id = products.id
            LEFT JOIN categories
            ON products.category_id = categories.id
            WHERE cart.user_id = ?
            ORDER BY cart.id DESC
        `,
        [userId]
    );

    return rows;
}

function summarizeCart(items) {
    return {
        items,
        totalQuantity: items.reduce((sum, item) => sum + Number(item.quantity), 0),
        totalAmount: items.reduce((sum, item) => sum + Number(item.line_total), 0)
    };
}

async function getCart(userId) {
    const items = await getCartItems(userId);
    return summarizeCart(items);
}

async function findCartItem(userId, productId) {
    const [rows] = await database().query(
        `
            SELECT *
            FROM cart
            WHERE user_id = ?
            AND product_id = ?
            LIMIT 1
        `,
        [userId, productId]
    );

    return rows[0] || null;
}

async function findCartItemById(userId, cartId) {
    const [rows] = await database().query(
        `
            SELECT
                cart.*,
                products.stock
            FROM cart
            INNER JOIN products
            ON cart.product_id = products.id
            WHERE cart.user_id = ?
            AND cart.id = ?
            LIMIT 1
        `,
        [userId, cartId]
    );

    return rows[0] || null;
}

async function addItem(userId, productId, quantity) {
    const product = await Product.getProductById(productId);
    if (!product) {
        return { error: "Product not found" };
    }

    if (Number(product.stock) <= 0) {
        return { error: "Product is out of stock" };
    }

    const existingItem = await findCartItem(userId, productId);
    const requestedQuantity = Number(quantity);
    const nextQuantity = existingItem
        ? Number(existingItem.quantity) + requestedQuantity
        : requestedQuantity;

    if (nextQuantity > Number(product.stock)) {
        return { error: `Only ${product.stock} item(s) available` };
    }

    if (existingItem) {
        await database().query(
            "UPDATE cart SET quantity = ? WHERE id = ?",
            [nextQuantity, existingItem.id]
        );
    } else {
        await database().query(
            `
                INSERT INTO cart (user_id, product_id, quantity)
                VALUES (?, ?, ?)
            `,
            [userId, productId, requestedQuantity]
        );
    }

    return getCart(userId);
}

async function updateItem(userId, cartId, quantity) {
    const item = await findCartItemById(userId, cartId);
    if (!item) {
        return { error: "Cart item not found" };
    }

    if (Number(quantity) > Number(item.stock)) {
        return { error: `Only ${item.stock} item(s) available` };
    }

    await database().query(
        "UPDATE cart SET quantity = ? WHERE id = ? AND user_id = ?",
        [quantity, cartId, userId]
    );

    return getCart(userId);
}

async function removeItem(userId, cartId) {
    const [result] = await database().query(
        "DELETE FROM cart WHERE id = ? AND user_id = ?",
        [cartId, userId]
    );

    if (result.affectedRows === 0) {
        return { error: "Cart item not found" };
    }

    return getCart(userId);
}

async function clearCart(userId) {
    await database().query(
        "DELETE FROM cart WHERE user_id = ?",
        [userId]
    );

    return getCart(userId);
}

module.exports = {
    getCart,
    addItem,
    updateItem,
    removeItem,
    clearCart
};
