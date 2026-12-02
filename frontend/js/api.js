import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/13.0.0/firebase-auth.js";
import { auth } from "./firebase.js";

const LOCAL_API_URL = "http://localhost:3000";
const PRODUCTION_API_URL = "https://SEU-BACKEND.onrender.com";

export const API_URL = ["localhost", "127.0.0.1"].includes(window.location.hostname)
    ? LOCAL_API_URL
    : PRODUCTION_API_URL;
const LOGIN_PAGE = "../../index.html";

export function waitForUser() {
    return new Promise((resolve) => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            unsubscribe();
            if (!user) {
                window.location.href = LOGIN_PAGE;
                return;
            }
            resolve(user);
        });
    });
}

export async function logout() {
    try {
        await signOut(auth);
    } finally {
        window.location.href = LOGIN_PAGE;
    }
}

export async function apiFetch(path, options = {}) {
    const user = auth.currentUser || await waitForUser();
    const idToken = await user.getIdToken();

    const isFormData = options.body instanceof FormData;

    const response = await fetch(API_URL + path, {
        ...options,
        headers: {
            ...(isFormData ? {} : { "Content-Type": "application/json" }),
            Authorization: `Bearer ${idToken}`,
            ...(options.headers || {})
        }
    });

    if (response.status === 401) {
        await logout();
        throw new Error("Sessão expirada. Faça login novamente.");
    }

    if (response.status === 204) {
        return null;
    }

    const data = await response.json().catch(() => null);

    if (!response.ok) {
        throw new Error(data?.message || "Não foi possível completar a operação.");
    }

    return data;
}

export function formatDate(value) {
    if (!value) return "-";
    return new Date(value).toLocaleDateString("pt-BR", { timeZone: "UTC" });
}

export const LABELS = {
    equipmentStatus: { ACTIVE: "Ativo", MAINTENANCE: "Em manutenção", INACTIVE: "Inativo" },
    workOrderStatus: { OPEN: "Aberta", IN_PROGRESS: "Em andamento", COMPLETED: "Concluída" },
    priority: { LOW: "Baixa", MEDIUM: "Média", HIGH: "Alta", CRITICAL: "Crítica" },
    type: { PREVENTIVE: "Preventiva", CORRECTIVE: "Corretiva" },
    role: { ADMIN: "Administrador", TECHNICIAN: "Técnico" }
};