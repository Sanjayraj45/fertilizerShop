const Cart = require("../models/cartModel");
const { isPositiveInteger } = require("../utils/validators");

async function getCart(req, res) {
    try {
        const cart = await Cart.getCart(req.session.user.id);

        return res.json({
            success: true,
            data: cart
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Unable to load cart"
        });
    }
}

async function addToCart(req, res) {
    try {
        const productId = req.body.productId || req.body.product_id;
        const quantity = req.body.quantity || 1;

        if (!isPositiveInteger(productId) || !isPositiveInteger(quantity)) {
            return res.status(400).json({
                success: false,
                message: "Select a valid product and quantity"
            });
        }

        const cart = await Cart.addItem(
            req.session.user.id,
            Number(productId),
            Number(quantity)
        );

        if (cart.error) {
            return res.status(400).json({
                success: false,
                message: cart.error
            });
        }

        return res.status(201).json({
            success: true,
            message: "Product added to cart",
            data: cart
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Unable to add product to cart"
        });
    }
}

async function updateCartItem(req, res) {
    try {
        if (!isPositiveInteger(req.params.id) || !isPositiveInteger(req.body.quantity)) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid quantity"
            });
        }

        const cart = await Cart.updateItem(
            req.session.user.id,
            Number(req.params.id),
            Number(req.body.quantity)
        );

        if (cart.error) {
            return res.status(400).json({
                success: false,
                message: cart.error
            });
        }

        return res.json({
            success: true,
            message: "Cart updated",
            data: cart
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Unable to update cart"
        });
    }
}

async function removeCartItem(req, res) {
    try {
        const cart = await Cart.removeItem(req.session.user.id, Number(req.params.id));

        if (cart.error) {
            return res.status(404).json({
                success: false,
                message: cart.error
            });
        }

        return res.json({
            success: true,
            message: "Item removed",
            data: cart
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Unable to remove item"
        });
    }
}

async function clearCart(req, res) {
    try {
        const cart = await Cart.clearCart(req.session.user.id);

        return res.json({
            success: true,
            message: "Cart emptied",
            data: cart
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Unable to empty cart"
        });
    }
}

module.exports = {
    getCart,
    addToCart,
    updateCartItem,
    removeCartItem,
    clearCart
};
