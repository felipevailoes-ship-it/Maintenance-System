import { createCrudPage } from "./crud.js";

const nameInput = document.getElementById("name");
const descriptionInput = document.getElementById("description");

createCrudPage({
    endpoint: "/categories",
    label: "categoria",
    columns: (item) => [item.id, item.name, item.description],
    searchText: (item) => `${item.name} ${item.description || ""}`,
    deleteName: (item) => item.name,
    fillForm: (item) => {
        nameInput.value = item.name;
        descriptionInput.value = item.description || "";
    },
    readForm: () => ({
        name: nameInput.value,
        description: descriptionInput.value
    })
});