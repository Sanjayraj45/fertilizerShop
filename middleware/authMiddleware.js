function sendUnauthorized(res, message = "Authentication required") {
    return res.status(401).json({
        success: false,
        message
    });
}

function requireAuth(req, res, next) {
    if (!req.session || !req.session.user) {
        return sendUnauthorized(res);
    }

    next();
}

function requireAdmin(req, res, next) {
    if (!req.session || !req.session.user) {
        return sendUnauthorized(res);
    }

    if (req.session.user.role !== "admin") {
        return res.status(403).json({
            success: false,
            message: "Admin access required"
        });
    }

    next();
}

function requireAuthPage(req, res, next) {
    if (!req.session || !req.session.user) {
        const redirect = encodeURIComponent(req.originalUrl);
        return res.redirect(`/login.html?redirect=${redirect}`);
    }

    next();
}

function requireAdminPage(req, res, next) {
    if (!req.session || !req.session.user) {
        const redirect = encodeURIComponent(req.originalUrl);
        return res.redirect(`/login.html?redirect=${redirect}`);
    }

    if (req.session.user.role !== "admin") {
        return res.redirect("/index.html");
    }

    next();
}

module.exports = {
    requireAuth,
    requireAdmin,
    requireAuthPage,
    requireAdminPage
};
