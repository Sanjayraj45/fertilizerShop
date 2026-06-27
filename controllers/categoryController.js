const Category = require("../models/categoryModel");
const {
    normalizeString,
    validateCategory
} = require("../utils/validators");

async function getCategories(req, res) {
    try {
        const categories = await Category.getAllCategories();

        return res.json({
            success: true,
            data: categories
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Unable to load categories"
        });
    }
}

async function createCategory(req, res) {
    try {
        const validationError = validateCategory(req.body);
        if (validationError) {
            return res.status(400).json({ success: false, message: validationError });
        }

        const category = await Category.createCategory({
            category_name: normalizeString(req.body.category_name || req.body.name),
            image: normalizeString(req.body.image) || "placeholder.jpg"
        });

        return res.status(201).json({
            success: true,
            message: "Category created",
            data: category
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Category creation failed"
        });
    }
}

async function updateCategory(req, res) {
    try {
        const validationError = validateCategory(req.body);
        if (validationError) {
            return res.status(400).json({ success: false, message: validationError });
        }

        const existingCategory = await Category.getCategoryById(req.params.id);
        if (!existingCategory) {
            return res.status(404).json({
                success: false,
                message: "Category not found"
            });
        }

        const category = await Category.updateCategory(req.params.id, {
            category_name: normalizeString(req.body.category_name || req.body.name),
            image: normalizeString(req.body.image) || existingCategory.image || "placeholder.jpg"
        });

        return res.json({
            success: true,
            message: "Category updated",
            data: category
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Category update failed"
        });
    }
}

async function deleteCategory(req, res) {
    try {
        const deleted = await Category.deleteCategory(req.params.id);
        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: "Category not found"
            });
        }

        return res.json({
            success: true,
            message: "Category deleted"
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Category deletion failed"
        });
    }
}

module.exports = {
    getCategories,
    createCategory,
    updateCategory,
    deleteCategory
};
