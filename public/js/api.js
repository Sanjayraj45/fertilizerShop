(function () {
    const state = {
        user: null,
        loaded: false
    };

    async function api(path, options = {}) {
        const config = {
            credentials: "include",
            ...options,
            headers: {
                ...(options.headers || {})
            }
        };

        if (config.body && !(config.body instanceof FormData)) {
            config.headers["Content-Type"] = "application/json";
            config.body = typeof config.body === "string" ? config.body : JSON.stringify(config.body);
        }

        const response = await fetch(path, config);
        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
            throw new Error(data.message || "Request failed");
        }

        return data;
    }

    function showMessage(target, message, type = "success") {
        const element = typeof target === "string" ? document.querySelector(target) : target;
        if (!element) {
            return;
        }

        element.textContent = message;
        element.className = `message ${type}`;
        element.hidden = false;
    }

    function formatCurrency(value) {
        return `Rs. ${Number(value || 0).toFixed(2)}`;
    }

    function imagePath(image) {
        if (!image) {
            return "/images/placeholder.jpg";
        }

        if (image.startsWith("http") || image.startsWith("/")) {
            return image;
        }

        if (image.startsWith("uploads/")) {
            return `/${image}`;
        }

        return `/images/${image}`;
    }

    function redirectToLogin() {
        const redirect = encodeURIComponent(`${window.location.pathname}${window.location.search}`);
        window.location.href = `/login.html?redirect=${redirect}`;
    }

    async function loadCurrentUser() {
        try {
            const result = await api("/api/auth/me");
            state.user = result.user;
            state.loaded = true;
            refreshNavigation();
            return state.user;
        } catch (error) {
            state.user = null;
            state.loaded = true;
            refreshNavigation();
            return null;
        }
    }

    async function requireAuth() {
        const user = state.loaded ? state.user : await loadCurrentUser();
        if (!user) {
            redirectToLogin();
            return null;
        }

        return user;
    }

    async function requireAdmin() {
        const user = await requireAuth();
        if (!user) {
            return null;
        }

        if (user.role !== "admin") {
            window.location.href = "/index.html";
            return null;
        }

        return user;
    }

    async function logout() {
        try {
            await api("/api/auth/logout", { method: "POST" });
        } finally {
            state.user = null;
            window.location.href = "/login.html";
        }
    }

    function refreshNavigation() {
        document.querySelectorAll(".login-btn").forEach((button) => {
            if (state.user) {
                button.textContent = state.user.role === "admin" ? "Admin" : "Profile";
                button.onclick = () => {
                    window.location.href = state.user.role === "admin" ? "/admin.html" : "/profile.html";
                };
            } else {
                button.textContent = "Login";
                button.onclick = () => {
                    window.location.href = "/login.html";
                };
            }
        });

        document.querySelectorAll(".nav-icons a").forEach((link) => {
            if (link.querySelector(".fa-cart-shopping")) {
                link.href = "/cart.html";
                link.title = "Cart";
            }
        });

        document.querySelectorAll("[data-auth-name]").forEach((element) => {
            element.textContent = state.user ? state.user.name : "";
        });

        document.querySelectorAll("[data-admin-only]").forEach((element) => {
            element.hidden = !state.user || state.user.role !== "admin";
        });

        document.querySelectorAll("[data-logged-in]").forEach((element) => {
            element.hidden = !state.user;
        });

        document.querySelectorAll("[data-logged-out]").forEach((element) => {
            element.hidden = !!state.user;
        });
    }

    window.FS = {
        api,
        auth: {
            state,
            loadCurrentUser,
            requireAuth,
            requireAdmin,
            logout
        },
        ui: {
            showMessage,
            formatCurrency,
            imagePath
        }
    };

    window.logout = logout;
    window.getProducts = async function getProducts(query = "") {
        const result = await api(`/api/products${query}`);
        return Array.isArray(result) ? result : result.data || [];
    };

    document.addEventListener("DOMContentLoaded", loadCurrentUser);
})();
