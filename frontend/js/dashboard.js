import { apiFetch, LABELS } from "./api.js";
import { initLayout } from "./layout.js";

const activesTotal = document.getElementById("activesTotal");
const maintenanceEquipmentsTotal = document.getElementById("maintenanceEquipmentsTotal");
const preventiveTotal = document.getElementById("preventiveTotal");
const openWorkOrdersTotal = document.getElementById("openWorkOrdersTotal");
const equipmentsTable = document.getElementById("equipmentsTable");
const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");
const feedback = document.getElementById("feedback");

const badgeClass = {
    ACTIVE: "text-bg-success",
    MAINTENANCE: "text-bg-warning",
    INACTIVE: "text-bg-secondary"
};

let equipments = [];

function equipmentsTableRender(list) {
    equipmentsTable.innerHTML = "";

    if (list.length === 0) {
        const row = equipmentsTable.insertRow();
        const cell = row.insertCell();
        cell.colSpan = 4;
        cell.className = "text-center text-muted";
        cell.textContent = "Nenhum equipamento encontrado.";
        return;
    }

    list.forEach((equipment) => {
        const row = equipmentsTable.insertRow();
        row.insertCell().textContent = equipment.name;
        row.insertCell().textContent = equipment.patrimony;
        row.insertCell().textContent = equipment.location?.name ?? "-";

        const badge = document.createElement("span");
        badge.className = `badge ${badgeClass[equipment.status]}`;
        badge.textContent = LABELS.equipmentStatus[equipment.status];
        row.insertCell().appendChild(badge);
    });
}

function filterEquipments() {
    const term = searchInput.value.trim().toLowerCase();
    const result = equipments.filter((equipment) =>
        `${equipment.name} ${equipment.patrimony} ${equipment.location?.name}`.toLowerCase().includes(term)
    );
    equipmentsTableRender(result);
}

async function dashboardLoad() {
    try {
        const [totals, list] = await Promise.all([
            apiFetch("/dashboard"),
            apiFetch("/equipments")
        ]);

        activesTotal.textContent = totals.activeEquips;
        maintenanceEquipmentsTotal.textContent = totals.inMaintenance;
        preventiveTotal.textContent = totals.preventiveMaintenance;
        openWorkOrdersTotal.textContent = totals.openWorkOrders;

        equipments = list;
        filterEquipments();
    } catch (error) {
        feedback.textContent = error.message;
        feedback.hidden = false;
    }
}

searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    filterEquipments();
});

searchInput.addEventListener("input", filterEquipments);

await initLayout();
await dashboardLoad();