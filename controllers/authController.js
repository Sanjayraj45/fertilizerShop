const bcrypt = require("bcrypt");
const User = require("../models/userModel");
const {
    normalizeString,
    normalizeEmail,
    validateRegister,
    validateLogin,
    validateProfile,
    validatePasswordChange
} = require("../utils/validators");

function sessionUser(user) {
    return {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone || "",
        address: user.address || "",
        city: user.city || "",
        postal_code: user.postal_code || ""
    };
}

function setSession(req, user) {
    req.session.user = sessionUser(user);
}

async function register(req, res) {
    try {
        const validationError = validateRegister(req.body);
        if (validationError) {
            return res.status(400).json({ success: false, message: validationError });
        }

        const email = normalizeEmail(req.body.email);
        const existingUser = await User.findByEmail(email);
        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email is already registered"
            });
        }

        const passwordHash = await bcrypt.hash(String(req.body.password), 10);
        const user = await User.createUser({
            name: normalizeString(req.body.name),
            email,
            passwordHash
        });

        setSession(req, user);

        return res.status(201).json({
            success: true,
            message: "Registration successful",
            user: sessionUser(user)
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Registration failed"
        });
    }
}

async function login(req, res) {
    try {
        const validationError = validateLogin(req.body);
        if (validationError) {
            return res.status(400).json({ success: false, message: validationError });
        }

        const user = await User.findByEmail(normalizeEmail(req.body.email));
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const passwordMatches = await bcrypt.compare(
            String(req.body.password),
            user.password
        );

        if (!passwordMatches) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        setSession(req, user);

        return res.json({
            success: true,
            message: "Login successful",
            user: sessionUser(user)
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Login failed"
        });
    }
}

function logout(req, res) {
    req.session.destroy((error) => {
        if (error) {
            return res.status(500).json({
                success: false,
                message: "Logout failed"
            });
        }

        res.clearCookie("connect.sid");
        return res.json({
            success: true,
            message: "Logged out successfully"
        });
    });
}

async function me(req, res) {
    try {
        if (!req.session.user) {
            return res.json({ success: true, user: null });
        }

        const user = await User.findById(req.session.user.id);
        if (!user) {
            req.session.destroy(() => {});
            return res.json({ success: true, user: null });
        }

        setSession(req, user);

        return res.json({
            success: true,
            user: sessionUser(user)
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Unable to load user"
        });
    }
}

async function updateProfile(req, res) {
    try {
        const validationError = validateProfile(req.body);
        if (validationError) {
            return res.status(400).json({ success: false, message: validationError });
        }

        const email = normalizeEmail(req.body.email);
        const existingUser = await User.findByEmail(email);
        if (existingUser && existingUser.id !== req.session.user.id) {
            return res.status(409).json({
                success: false,
                message: "Email is already registered"
            });
        }

        const user = await User.updateProfile(req.session.user.id, {
            name: normalizeString(req.body.name),
            email,
            phone: normalizeString(req.body.phone),
            address: normalizeString(req.body.address),
            city: normalizeString(req.body.city),
            postal_code: normalizeString(req.body.postal_code)
        });

        setSession(req, user);

        return res.json({
            success: true,
            message: "Profile updated",
            user: sessionUser(user)
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Profile update failed"
        });
    }
}

async function changePassword(req, res) {
    try {
        const validationError = validatePasswordChange(req.body);
        if (validationError) {
            return res.status(400).json({ success: false, message: validationError });
        }

        const user = await User.findByIdWithPassword(req.session.user.id);
        const passwordMatches = await bcrypt.compare(
            String(req.body.currentPassword),
            user.password
        );

        if (!passwordMatches) {
            return res.status(400).json({
                success: false,
                message: "Current password is incorrect"
            });
        }

        const passwordHash = await bcrypt.hash(String(req.body.newPassword), 10);
        await User.updatePassword(req.session.user.id, passwordHash);

        return res.json({
            success: true,
            message: "Password changed successfully"
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Password change failed"
        });
    }
}

module.exports = {
    register,
    login,
    logout,
    me,
    updateProfile,
    changePassword
};
