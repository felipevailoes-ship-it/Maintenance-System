import { createCrudPage } from "./crud.js";

const fields = ["name", "zipCode", "street", "number", "complement", "neighborhood", "city", "state"];
const inputs = Object.fromEntries(fields.map((field) => [field, document.getElementById(field)]));
const btnCep = document.getElementById("btnCep");
const formError = document.getElementById("formError");

function formatZipCode(value) {
    const digits = String(value || "").replace(/\D/g, "");
    return digits.length === 8 ? `${digits.slice(0, 5)}-${digits.slice(5)}` : value;
}

btnCep.addEventListener("click", async () => {
    const cep = inputs.zipCode.value.replace(/\D/g, "");
    formError.hidden = true;

    if (cep.length !== 8) {
        formError.textContent = "Informe um CEP com 8 dígitos.";
        formError.hidden = false;
        return;
    }

    try {
        btnCep.disabled = true;
        const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
        const data = await response.json();

        if (data.erro) {
            throw new Error("CEP não encontrado.");
        }

        inputs.zipCode.value = formatZipCode(cep);
        inputs.street.value = data.logradouro;
        inputs.neighborhood.value = data.bairro;
        inputs.city.value = data.localidade;
        inputs.state.value = data.uf;
        inputs.number.focus();
    } catch (error) {
        formError.textContent = error.message === "CEP não encontrado." ? error.message : "Não foi possível buscar o CEP.";
        formError.hidden = false;
    } finally {
        btnCep.disabled = false;
    }
});

createCrudPage({
    endpoint: "/locations",
    label: "local",
    columns: (item) => [
        item.id,
        item.name,
        formatZipCode(item.zipCode),
        [item.street, item.number, item.complement, item.neighborhood].filter(Boolean).join(", "),
        item.city,
        item.state
    ],
    searchText: (item) => fields.map((field) => item[field] || "").join(" "),
    deleteName: (item) => item.name,
    fillForm: (item) => {
        fields.forEach((field) => (inputs[field].value = item[field] || ""));
        inputs.zipCode.value = formatZipCode(item.zipCode);
    },
    readForm: () => Object.fromEntries(fields.map((field) => [field, inputs[field].value]))
});