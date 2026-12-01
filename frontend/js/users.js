import { createCrudPage } from "./crud.js";
import { LABELS } from "./api.js";

const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const passwordHelp = document.getElementById("passwordHelp");
const roleSelect = document.getElementById("role");
const activeSelect = document.getElementById("active");

createCrudPage({
    endpoint: "/users",
    label: "usuário",
    columns: (item) => [
        item.id,
        item.name,
        item.email,
        LABELS.role[item.role],
        item.active ? "Ativo" : "Inativo"
    ],
    searchText: (item) => `${item.name} ${item.email} ${LABELS.role[item.role]}`,
    deleteName: (item) => item.name,
    beforeOpen: async (item) => {
        passwordInput.required = !item;
        passwordHelp.textContent = item
            ? "Deixe em branco para manter a senha atual."
            : "Mínimo de 6 caracteres.";
    },
    fillForm: (item) => {
        nameInput.value = item.name;
        emailInput.value = item.email;
        roleSelect.value = item.role;
        activeSelect.value = String(item.active);
    },
    readForm: () => ({
        name: nameInput.value,
        email: emailInput.value,
        password: passwordInput.value,
        role: roleSelect.value,
        active: activeSelect.value === "true"
    })
});