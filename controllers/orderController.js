const Order = require("../models/orderModel");
const {
    normalizeString,
    normalizeEmail,
    validateCheckout,
    validateOrderStatus
} = require("../utils/validators");

function checkoutPayload(body) {
    return {
        customer_name: normalizeString(body.customer_name || body.name),
        customer_email: normalizeEmail(body.customer_email || body.email),
        customer_phone: normalizeString(body.customer_phone || body.phone),
        shipping_address: normalizeString(body.shipping_address || body.address),
        city: normalizeString(body.city),
        postal_code: normalizeString(body.postal_code),
        notes: normalizeString(body.notes)
    };
}

async function placeOrder(req, res) {
    try {
        const validationError = validateCheckout(req.body);
        if (validationError) {
            return res.status(400).json({ success: false, message: validationError });
        }

        const order = await Order.placeOrder(
            req.session.user.id,
            checkoutPayload(req.body)
        );

        if (order.error) {
            return res.status(400).json({
                success: false,
                message: order.error
            });
        }

        return res.status(201).json({
            success: true,
            message: "Order placed successfully",
            data: order
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Unable to place order"
        });
    }
}

async function getMyOrders(req, res) {
    try {
        const orders = await Order.getOrdersByUser(req.session.user.id);

        return res.json({
            success: true,
            data: orders
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Unable to load orders"
        });
    }
}

async function getAdminOrders(req, res) {
    try {
        const orders = await Order.getAllOrders();

        return res.json({
            success: true,
            data: orders
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Unable to load orders"
        });
    }
}

async function updateStatus(req, res) {
    try {
        const status = normalizeString(req.body.status);
        const validationError = validateOrderStatus(status);

        if (validationError) {
            return res.status(400).json({ success: false, message: validationError });
        }

        const order = await Order.updateOrderStatus(req.params.id, status);
        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        return res.json({
            success: true,
            message: "Order status updated",
            data: order
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Unable to update order"
        });
    }
}

module.exports = {
    placeOrder,
    getMyOrders,
    getAdminOrders,
    updateStatus
};
