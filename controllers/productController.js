const Product = require("../models/productModel");
const {
    normalizeString,
    validateProduct
} = require("../utils/validators");

function productPayload(req, existingProduct = null) {
    return {
        name: normalizeString(req.body.name),
        description: normalizeString(req.body.description),
        price: Number(req.body.price),
        stock: Number(req.body.stock),
        image: req.file
            ? `uploads/${req.file.filename}`
            : normalizeString(req.body.existing_image || req.body.image) || (existingProduct && existingProduct.image) || "placeholder.jpg",
        category_id: req.body.category_id ? Number(req.body.category_id) : null
    };
}

async function getProducts(req, res) {
    try {
        const products = await Product.getAllProducts({
            search: normalizeString(req.query.search),
            category: normalizeString(req.query.category),
            categoryId: req.query.category_id ? Number(req.query.category_id) : null,
            stock: normalizeString(req.query.stock),
            minPrice: req.query.min_price ? Number(req.query.min_price) : null,
            maxPrice: req.query.max_price ? Number(req.query.max_price) : null,
            sort: normalizeString(req.query.sort)
        });

        return res.json({
            success: true,
            data: products
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Unable to load products"
        });
    }
}

async function getProduct(req, res) {
    try {
        const product = await Product.getProductById(req.params.id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        return res.json({
            success: true,
            data: product
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Unable to load product"
        });
    }
}

async function getRelatedProducts(req, res) {
    try {
        const product = await Product.getProductById(req.params.id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        const products = await Product.getRelatedProducts(product.id, product.category_id);

        return res.json({
            success: true,
            data: products
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Unable to load related products"
        });
    }
}

async function createProduct(req, res) {
    try {
        const validationError = validateProduct(req.body);
        if (validationError) {
            return res.status(400).json({ success: false, message: validationError });
        }

        const product = await Product.createProduct(productPayload(req));

        return res.status(201).json({
            success: true,
            message: "Product created",
            data: product
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Product creation failed"
        });
    }
}

async function updateProduct(req, res) {
    try {
        const validationError = validateProduct(req.body);
        if (validationError) {
            return res.status(400).json({ success: false, message: validationError });
        }

        const existingProduct = await Product.getProductById(req.params.id);
        if (!existingProduct) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        const product = await Product.updateProduct(
            req.params.id,
            productPayload(req, existingProduct)
        );

        return res.json({
            success: true,
            message: "Product updated",
            data: product
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Product update failed"
        });
    }
}

async function deleteProduct(req, res) {
    try {
        const deleted = await Product.deleteProduct(req.params.id);
        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        return res.json({
            success: true,
            message: "Product deleted"
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Product deletion failed"
        });
    }
}

module.exports = {
    getProducts,
    getProduct,
    getRelatedProducts,
    createProduct,
    updateProduct,
    deleteProduct
};
