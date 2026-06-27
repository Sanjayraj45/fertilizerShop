document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("contactForm");

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        const payload = Object.fromEntries(new FormData(form).entries());
        const btn = form.querySelector("button[type=submit]");
        btn.disabled = true;

        try {
            await FS.api("/api/contact", { method: "POST", body: payload });
            FS.ui.showMessage("#contactMessage", "Message sent! We'll get back to you soon.");
            form.reset();
        } catch (error) {
            FS.ui.showMessage("#contactMessage", error.message, "error");
        } finally {
            btn.disabled = false;
        }
    });
});
