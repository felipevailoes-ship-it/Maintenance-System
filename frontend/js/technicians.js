import { createCrudPage } from "./crud.js";

const nameInput = document.getElementById("name");
const phoneInput = document.getElementById("phone");
const emailInput = document.getElementById("email");
const specialtyInput = document.getElementById("specialty");

createCrudPage({
    endpoint: "/technicians",
    label: "técnico",
    columns: (item) => [item.id, item.name, item.phone, item.email, item.specialty],
    searchText: (item) => `${item.name} ${item.phone} ${item.email} ${item.specialty}`,
    deleteName: (item) => item.name,
    fillForm: (item) => {
        nameInput.value = item.name;
        phoneInput.value = item.phone;
        emailInput.value = item.email;
        specialtyInput.value = item.specialty;
    },
    readForm: () => ({
        name: nameInput.value,
        phone: phoneInput.value,
        email: emailInput.value,
        specialty: specialtyInput.value
    })
});