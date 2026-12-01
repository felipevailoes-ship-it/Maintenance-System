import { createCrudPage, fillSelect } from "./crud.js";
import { apiFetch, formatDate, LABELS } from "./api.js";

const nameInput = document.getElementById("name");
const categorySelect = document.getElementById("categoryId");
const locationSelect = document.getElementById("locationId");
const patrimonyInput = document.getElementById("patrimony");
const statusSelect = document.getElementById("status");
const acquisitionDateInput = document.getElementById("acquisitionDate");
const photoInput = document.getElementById("photo");
const photoPreview = document.getElementById("photoPreview");

const historyModal = document.getElementById("historyModal");
const historyTitle = document.getElementById("historyTitle");
const historyPhoto = document.getElementById("historyPhoto");
const historyDetails = document.getElementById("historyDetails");
const historyTable = document.getElementById("historyTable");

let page;

function showPreview(url) {
    photoPreview.hidden = !url;
    photoPreview.src = url || "";
}

photoInput.addEventListener("change", () => {
    const file = photoInput.files[0];
    showPreview(file ? URL.createObjectURL(file) : null);
});

page = await createCrudPage({
    endpoint: "/equipments",
    label: "equipamento",
    columns: (item) => [
        item.id,
        item.name,
        item.category?.name,
        item.location?.name,
        item.patrimony,
        LABELS.equipmentStatus[item.status],
        formatDate(item.acquisitionDate),
        item.photoUrl ? "Sim" : "Não"
    ],
    searchText: (item) => `${item.name} ${item.patrimony} ${item.category?.name} ${item.location?.name} ${LABELS.equipmentStatus[item.status]}`,
    deleteName: (item) => `${item.name} (${item.patrimony})`,
    beforeOpen: async (item) => {
        const [categories, locations] = await Promise.all([
            apiFetch("/categories"),
            apiFetch("/locations")
        ]);

        if (categories.length === 0 || locations.length === 0) {
            throw new Error("Cadastre pelo menos uma categoria e um local antes de cadastrar equipamentos.");
        }

        fillSelect(categorySelect, categories, (category) => category.name);
        fillSelect(locationSelect, locations, (location) => location.name);
        showPreview(item?.photoUrl);
    },
    fillForm: (item) => {
        nameInput.value = item.name;
        categorySelect.value = item.categoryId;
        locationSelect.value = item.locationId;
        patrimonyInput.value = item.patrimony;
        statusSelect.value = item.status;
        acquisitionDateInput.value = item.acquisitionDate ? item.acquisitionDate.slice(0, 10) : "";
    },
    readForm: () => ({
        name: nameInput.value,
        categoryId: categorySelect.value,
        locationId: locationSelect.value,
        patrimony: patrimonyInput.value,
        status: statusSelect.value,
        acquisitionDate: acquisitionDateInput.value || null
    }),
    afterSave: async (saved) => {
        const file = photoInput.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append("photo", file);

        try {
            await apiFetch(`/equipments/${saved.id}/photo`, { method: "POST", body: formData });
        } catch (error) {
            alert(`O equipamento foi salvo, mas a foto não foi enviada: ${error.message}`);
        }
    }
});

document.getElementById("btnHistory").addEventListener("click", async () => {
    if (!page.requireSelection()) return;

    try {
        const { equipment, history } = await apiFetch(`/equipments/${page.getSelected().id}/history`);

        historyTitle.textContent = `Histórico: ${equipment.name} (${equipment.patrimony})`;
        historyDetails.textContent = `${equipment.category?.name} · ${equipment.location?.name} · ${LABELS.equipmentStatus[equipment.status]}`;
        historyPhoto.hidden = !equipment.photoUrl;
        historyPhoto.src = equipment.photoUrl || "";

        historyTable.innerHTML = "";

        if (history.length === 0) {
            const cell = historyTable.insertRow().insertCell();
            cell.colSpan = 7;
            cell.className = "text-center text-muted";
            cell.textContent = "Nenhuma manutenção registrada para este equipamento.";
        }

        history.forEach((order) => {
            const row = historyTable.insertRow();
            [
                order.protocol,
                LABELS.type[order.type],
                order.technician?.name,
                LABELS.workOrderStatus[order.status],
                order.description,
                formatDate(order.openedAt),
                formatDate(order.completedAt)
            ].forEach((value) => (row.insertCell().textContent = value ?? "-"));
        });

        historyModal.showModal();
    } catch (error) {
        page.showFeedback(error.message, "danger");
    }
});

document.getElementById("btnCloseHistory").addEventListener("click", () => historyModal.close());