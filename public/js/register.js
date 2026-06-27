document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("registerForm");
    const message = document.getElementById("registerMessage");

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        const payload = Object.fromEntries(new FormData(form).entries());

        try {
            await FS.api("/api/auth/register", {
                method: "POST",
                body: payload
            });

            FS.ui.showMessage(message, "Account created successfully");
            window.location.href = "/profile.html";
        } catch (error) {
            FS.ui.showMessage(message, error.message, "error");
        }
    });
});
