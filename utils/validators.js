function normalizeString(value) {
    return String(value || "").trim();
}

function normalizeEmail(email) {
    return normalizeString(email).toLowerCase();
}

function isEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isPositiveInteger(value) {
    const number = Number(value);
    return Number.isInteger(number) && number > 0;
}

function validateRegister(body) {
    const name = normalizeString(body.name);
    const email = normalizeEmail(body.email);
    const password = String(body.password || "");

    if (name.length < 2) {
        return "Name must be at least 2 characters";
    }

    if (!isEmail(email)) {
        return "Enter a valid email address";
    }

    if (password.length < 6) {
        return "Password must be at least 6 characters";
    }

    return null;
}

function validateLogin(body) {
    const email = normalizeEmail(body.email);
    const password = String(body.password || "");

    if (!isEmail(email)) {
        return "Enter a valid email address";
    }

    if (!password) {
        return "Password is required";
    }

    return null;
}

function validateProfile(body) {
    const name = normalizeString(body.name);
    const email = normalizeEmail(body.email);

    if (name.length < 2) {
        return "Name must be at least 2 characters";
    }

    if (!isEmail(email)) {
        return "Enter a valid email address";
    }

    return null;
}

function validatePasswordChange(body) {
    if (!body.currentPassword) {
        return "Current password is required";
    }

    if (!body.newPassword || String(body.newPassword).length < 6) {
        return "New password must be at least 6 characters";
    }

    return null;
}

function validateCategory(body) {
    const categoryName = normalizeString(body.category_name || body.name);

    if (categoryName.length < 2) {
        return "Category name must be at least 2 characters";
    }

    return null;
}

function validateProduct(body) {
    const name = normalizeString(body.name);
    const price = Number(body.price);
    const stock = Number(body.stock);

    if (name.length < 2) {
        return "Product name must be at least 2 characters";
    }

    if (!Number.isFinite(price) || price <= 0) {
        return "Product price must be greater than 0";
    }

    if (!Number.isInteger(stock) || stock < 0) {
        return "Stock must be 0 or more";
    }

    if (body.category_id && !isPositiveInteger(body.category_id)) {
        return "Select a valid category";
    }

    return null;
}

function validateCheckout(body) {
    const name = normalizeString(body.customer_name || body.name);
    const email = normalizeEmail(body.customer_email || body.email);
    const phone = normalizeString(body.customer_phone || body.phone);
    const address = normalizeString(body.shipping_address || body.address);
    const city = normalizeString(body.city);
    const postalCode = normalizeString(body.postal_code);

    if (name.length < 2) {
        return "Customer name is required";
    }

    if (!isEmail(email)) {
        return "Enter a valid email address";
    }

    if (phone.length < 7) {
        return "Enter a valid phone number";
    }

    if (address.length < 8) {
        return "Shipping address is required";
    }

    if (city.length < 2) {
        return "City is required";
    }

    if (postalCode.length < 4) {
        return "Postal code is required";
    }

    return null;
}

function validateOrderStatus(status) {
    const allowedStatuses = ["Pending", "Confirmed", "Delivered", "Cancelled"];

    if (!allowedStatuses.includes(status)) {
        return "Select a valid order status";
    }

    return null;
}

function validateContact(body) {
    const name = normalizeString(body.name);
    const email = normalizeEmail(body.email);
    const subject = normalizeString(body.subject);
    const message = normalizeString(body.message);

    if (name.length < 2) {
        return "Name is required";
    }

    if (!isEmail(email)) {
        return "Enter a valid email address";
    }

    if (subject.length < 3) {
        return "Subject is required";
    }

    if (message.length < 10) {
        return "Message must be at least 10 characters";
    }

    return null;
}

module.exports = {
    normalizeString,
    normalizeEmail,
    isEmail,
    isPositiveInteger,
    validateRegister,
    validateLogin,
    validateProfile,
    validatePasswordChange,
    validateCategory,
    validateProduct,
    validateCheckout,
    validateOrderStatus,
    validateContact
};
