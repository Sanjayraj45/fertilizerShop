document.addEventListener("DOMContentLoaded", async () => {
    const user = await FS.auth.requireAuth();
    if (!user) {
        return;
    }

    const profileForm = document.getElementById("profileForm");
    const passwordForm = document.getElementById("passwordForm");

    fillProfileForm(profileForm, user);

    profileForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        const payload = Object.fromEntries(new FormData(profileForm).entries());

        try {
            const result = await FS.api("/api/auth/profile", {
                method: "PUT",
                body: payload
            });

            fillProfileForm(profileForm, result.user);
            FS.ui.showMessage("#profileMessage", "Profile updated");
        } catch (error) {
            FS.ui.showMessage("#profileMessage", error.message, "error");
        }
    });

    passwordForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        const payload = Object.fromEntries(new FormData(passwordForm).entries());

        try {
            await FS.api("/api/auth/password", {
                method: "PUT",
                body: payload
            });

            passwordForm.reset();
            FS.ui.showMessage("#passwordMessage", "Password updated");
        } catch (error) {
            FS.ui.showMessage("#passwordMessage", error.message, "error");
        }
    });
});

function fillProfileForm(form, user) {
    ["name", "email", "phone", "address", "city", "postal_code"].forEach((field) => {
        form.elements[field].value = user[field] || "";
    });
}
