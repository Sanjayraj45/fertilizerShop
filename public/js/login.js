document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("loginForm");
    const message = document.getElementById("loginMessage");

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        const payload = Object.fromEntries(new FormData(form).entries());

        try {
            await FS.api("/api/auth/login", {
                method: "POST",
                body: payload
            });

            FS.ui.showMessage(message, "Login successful");
            const params = new URLSearchParams(window.location.search);
            window.location.href = params.get("redirect") || "/index.html";
        } catch (error) {
            FS.ui.showMessage(message, error.message, "error");
        }
    });
});
