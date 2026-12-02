import { createCrudPage, fillSelect } from "./crud.js";
import { apiFetch, formatDate, LABELS } from "./api.js";

const equipmentSelect = document.getElementById("equipmentId");
const technicianSelect = document.getElementById("technicianId");
const typeSelect = document.getElementById("type");
const statusSelect = document.getElementById("status");
const prioritySelect = document.getElementById("priority");
const descriptionInput = document.getElementById("description");
const statusFilter = document.getElementById("statusFilter");
const btnComplete = document.getElementById("btnComplete");
const lockedFields = [equipmentSelect, technicianSelect, typeSelect, prioritySelect, descriptionInput];

function readForm() {
    return {
        equipmentId: equipmentSelect.value,
        technicianId: technicianSelect.value,
        type: typeSelect.value,
        status: statusSelect.value,
        priority: prioritySelect.value,
        description: descriptionInput.value
    };
}

const page = await createCrudPage({
    endpoint: "/work-orders",
    label: "ordem de serviço",
    canEdit: () => true,
    columns: (item) => [
        item.id,
        item.protocol,
        item.equipment?.name,
        item.technician?.name,
        LABELS.type[item.type],
        LABELS.workOrderStatus[item.status],
        LABELS.priority[item.priority],
        formatDate(item.openedAt),
        formatDate(item.completedAt)
    ],
    searchText: (item) => `${item.protocol} ${item.equipment?.name} ${item.technician?.name} ${item.description}`,
    filter: (item) => !statusFilter.value || item.status === statusFilter.value,
    deleteName: (item) => item.protocol,
    beforeOpen: async (item, me) => {
        const isAdmin = me.role === "ADMIN";
        lockedFields.forEach((field) => (field.disabled = !isAdmin));

        const [equipments, technicians] = await Promise.all([
            apiFetch("/equipments"),
            apiFetch("/technicians")
        ]);

        if (equipments.length === 0 || technicians.length === 0) {
            throw new Error("Cadastre pelo menos um equipamento e um técnico antes de abrir uma ordem de serviço.");
        }

        fillSelect(equipmentSelect, equipments, (equipment) => `${equipment.name} (${equipment.patrimony})`);
        fillSelect(technicianSelect, technicians, (technician) => `${technician.name} - ${technician.specialty}`);
    },
    fillForm: (item) => {
        equipmentSelect.value = item.equipmentId;
        technicianSelect.value = item.technicianId;
        typeSelect.value = item.type;
        statusSelect.value = item.status;
        prioritySelect.value = item.priority;
        descriptionInput.value = item.description;
    },
    readForm,
    save: async (editing, me) => {
        if (editing && me.role !== "ADMIN") {
            return await apiFetch(`/work-orders/${editing.id}/status`, {
                method: "PUT",
                body: JSON.stringify({ status: statusSelect.value })
            });
        }

        const body = JSON.stringify(readForm());

        return editing
            ? await apiFetch(`/work-orders/${editing.id}`, { method: "PUT", body })
            : await apiFetch("/work-orders", { method: "POST", body });
    }
});

btnComplete.addEventListener("click", async () => {
    if (!page.requireSelection()) return;

    const order = page.getSelected();

    if (order.status === "COMPLETED") {
        page.showFeedback("Esta ordem de serviço já está concluída.", "warning");
        return;
    }

    try {
        await apiFetch(`/work-orders/${order.id}/complete`, { method: "PUT" });
        page.showFeedback(`Ordem ${order.protocol} concluída.`);
        await page.reload();
    } catch (error) {
        page.showFeedback(error.message, "danger");
    }
});

statusFilter.addEventListener("change", page.render);