import { apiFetch, waitForUser, logout, LABELS } from "./api.js";

export async function initLayout() {
    const sidebar = document.getElementById("sidebar");

    const [html] = await Promise.all([
        fetch("../sidebar.html").then((response) => response.text()),
        waitForUser()
    ]);

    sidebar.innerHTML = html;

    const currentFolder = window.location.pathname.split("/").slice(-2, -1)[0];
    sidebar.querySelectorAll("a.nav-link").forEach((link) => {
        if (link.getAttribute("href").includes(`/${currentFolder}/`)) {
            link.classList.add("active", "fw-bold");
        }
    });

    sidebar.querySelector("#logoutButton").addEventListener("click", logout);

    try {
        const me = await apiFetch("/users/me");
        sidebar.querySelector("#userInfo").textContent = `${me.name} (${LABELS.role[me.role]})`;

        document.body.dataset.role = me.role;

        if (me.role !== "ADMIN") {
            document.querySelectorAll("[data-admin-only]").forEach((element) => element.remove());
        }

        return me;
    } catch (error) {
        alert(error.message);
        await logout();
    }
}