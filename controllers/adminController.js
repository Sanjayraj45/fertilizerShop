const Admin = require("../models/adminModel");

async function getStats(req, res) {
    try {
        const stats = await Admin.getDashboardStats();

        return res.json({
            success: true,
            data: stats
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Unable to load dashboard statistics"
        });
    }
}

module.exports = {
    getStats
};
