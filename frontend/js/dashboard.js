import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/13.0.0/firebase-auth.js";
import { auth } from "./firebase.js";

const API_URL = "http://localhost:3000";
const LOGIN_PAGE = "../../index.html"; // dashboard fica em pages/dashboard/

const logoutButton = document.querySelector("#logoutButton");
const userInfo = document.querySelector("#userInfo");
const activesTotal = document.querySelector("#activesTotal");
const preventiveTotal = document.querySelector("#preventiveTotal");
const maintenanceEquipmentsTotal = document.querySelector("#maintenanceEquipmentsTotal");
const equipmentsTable = document.querySelector("#equipmentsTable");
const searchInput = document.querySelector("#searchInput");
const btnNewEquipment = document.querySelector("#btnNewEquipment");

const STATUS_LABELS = {
    ACTIVE: "Ativo",
    MAINTENANCE: "Manutenção",
    INACTIVE: "Inativo",
};

let equipments = []; // lista vinda da API, usada também na pesquisa

onAuthStateChanged(auth, async (user) => {
    if (!user) {
        window.location.href = LOGIN_PAGE;
        return;
    }

    userInfo.textContent = `Usuário: ${user.email}`;
    await loadEquipments(user);
});

logoutButton.addEventListener("click", async () => {
    try {
        await signOut(auth);
        window.location.href = LOGIN_PAGE;
    } catch (error) {
        console.error("Falha ao sair:", error.code);
        alert("Não foi possível encerrar a sessão, tente novamente.");
    }
});

async function loadEquipments(user) {
    try {
        const idToken = await user.getIdToken();

        const response = await fetch(`${API_URL}/equipments`, {
            headers: { Authorization: `Bearer ${idToken}` },
        });

        if (response.status === 401) {
            window.location.href = LOGIN_PAGE;
            return;
        }

        if (!response.ok) {
            throw new Error("Falha ao carregar equipamentos.");
        }

        equipments = await response.json();
        equipmentsTableRender(equipments);
        dashboardRefresh(equipments);
    } catch (error) {
        console.error("Erro ao carregar equipamentos:", error);
    }
}

// totais calculados a partir da lista de equipamentos
function dashboardRefresh(list) {
    activesTotal.textContent = list.filter((e) => e.status === "ACTIVE").length;
    maintenanceEquipmentsTotal.textContent = list.filter((e) => e.status === "MAINTENANCE").length;
    // preventivas dependem das ordens de serviço, que ainda não têm rota na API
    preventiveTotal.textContent = "-";
}

function equipmentsTableRender(list) {
    equipmentsTable.innerHTML = "";

    if (list.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");
        cell.colSpan = 3;
        cell.textContent = "Nenhum equipamento encontrado.";
        row.appendChild(cell);
        equipmentsTable.appendChild(row);
        return;
    }

    list.forEach((equipment) => {
        const row = document.createElement("tr");
        // textContent evita que um nome com HTML seja interpretado pela página
        [
            equipment.name,
            equipment.location ? equipment.location.name : "-",
            STATUS_LABELS[equipment.status] || equipment.status,
        ].forEach((value) => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });
        equipmentsTable.appendChild(row);
    });
}

searchInput.addEventListener("input", () => {
    const term = searchInput.value.toLowerCase();
    const result = equipments.filter((equipment) =>
        equipment.name.toLowerCase().includes(term)
    );
    equipmentsTableRender(result);
});

btnNewEquipment.addEventListener("click", () => {
    window.location.href = "../equipments/register-equipments.html";
});
