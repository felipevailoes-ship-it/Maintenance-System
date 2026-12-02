import { apiFetch } from "./api.js";
import { initLayout } from "./layout.js";

export async function createCrudPage(config) {
    const tableBody = document.getElementById("tableBody");
    const searchInput = document.getElementById("search");
    const feedback = document.getElementById("feedback");
    const formModal = document.getElementById("formModal");
    const modalTitle = document.getElementById("modalTitle");
    const form = document.getElementById("entityForm");
    const formError = document.getElementById("formError");
    const deleteModal = document.getElementById("deleteModal");
    const deleteMessage = document.getElementById("deleteMessage");

    let items = [];
    let selected = null;
    let editing = null;

    const me = await initLayout();
    const isAdmin = me?.role === "ADMIN";
    const canCreate = config.canCreate ? config.canCreate(me) : isAdmin;
    const canEdit = config.canEdit ? config.canEdit(me) : isAdmin;
    const canDelete = config.canDelete ? config.canDelete(me) : isAdmin;

    document.getElementById("btnNew").hidden = !canCreate;
    document.getElementById("btnEdit").hidden = !canEdit;
    document.getElementById("btnDelete").hidden = !canDelete;

    function showFeedback(message, type = "success") {
        feedback.className = `alert alert-${type}`;
        feedback.textContent = message;
        feedback.hidden = false;
        clearTimeout(showFeedback.timer);
        showFeedback.timer = setTimeout(() => (feedback.hidden = true), 4000);
    }

    function render() {
        const term = searchInput.value.trim().toLowerCase();
        const list = items.filter((item) => {
            const matchesSearch = config.searchText(item).toLowerCase().includes(term);
            const matchesFilter = config.filter ? config.filter(item) : true;
            return matchesSearch && matchesFilter;
        });

        tableBody.innerHTML = "";

        if (list.length === 0) {
            const row = tableBody.insertRow();
            const cell = row.insertCell();
            cell.colSpan = 20;
            cell.className = "text-center text-muted";
            cell.textContent = "Nenhum registro encontrado.";
            return;
        }

        list.forEach((item) => {
            const row = tableBody.insertRow();
            row.style.cursor = "pointer";

            config.columns(item).forEach((value) => {
                row.insertCell().textContent = value ?? "-";
            });

            if (selected && selected.id === item.id) {
                row.classList.add("table-primary");
            }

            row.addEventListener("click", () => {
                selected = selected && selected.id === item.id ? null : item;
                render();
            });

            row.addEventListener("dblclick", () => {
                if (!canEdit) return;
                selected = item;
                openForm(item);
            });
        });
    }

    async function load() {
        try {
            items = await apiFetch(config.endpoint);
            if (selected) {
                selected = items.find((item) => item.id === selected.id) || null;
            }
            render();
        } catch (error) {
            showFeedback(error.message, "danger");
        }
    }

    async function openForm(item = null) {
        editing = item;
        form.reset();
        formError.hidden = true;
        modalTitle.textContent = item ? `Editar ${config.label}` : `Cadastrar ${config.label}`;
        document.getElementById("btnSubmit").textContent = item ? "Salvar" : "Criar";

        try {
            if (config.beforeOpen) {
                await config.beforeOpen(item, me);
            }
            if (item) {
                config.fillForm(item);
            }
            formModal.showModal();
        } catch (error) {
            showFeedback(error.message, "danger");
        }
    }

    function requireSelection() {
        if (!selected) {
            showFeedback("Selecione um registro na tabela primeiro.", "warning");
            return false;
        }
        return true;
    }

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        formError.hidden = true;

        const submitButton = document.getElementById("btnSubmit");

        try {
            submitButton.disabled = true;
            let saved;

            if (config.save) {
                saved = await config.save(editing, me);
            } else {
                const body = JSON.stringify(config.readForm(editing));
                saved = editing
                    ? await apiFetch(`${config.endpoint}/${editing.id}`, { method: "PUT", body })
                    : await apiFetch(config.endpoint, { method: "POST", body });
            }

            if (config.afterSave) {
                await config.afterSave(saved, editing);
            }

            showFeedback(editing ? "Registro atualizado com sucesso." : "Registro cadastrado com sucesso.");
            formModal.close();
            await load();
        } catch (error) {
            formError.textContent = error.message;
            formError.hidden = false;
        } finally {
            submitButton.disabled = false;
        }
    });

    document.getElementById("btnNew").addEventListener("click", () => openForm());

    document.getElementById("btnEdit").addEventListener("click", () => {
        if (requireSelection()) openForm(selected);
    });

    document.getElementById("btnDelete").addEventListener("click", () => {
        if (!requireSelection()) return;
        deleteMessage.textContent = `Tem certeza que deseja excluir "${config.deleteName(selected)}"?`;
        deleteModal.showModal();
    });

    document.getElementById("btnCancel").addEventListener("click", () => formModal.close());
    document.getElementById("btnCancelDelete").addEventListener("click", () => deleteModal.close());

    document.getElementById("btnConfirmDelete").addEventListener("click", async () => {
        try {
            await apiFetch(`${config.endpoint}/${selected.id}`, { method: "DELETE" });
            deleteModal.close();
            selected = null;
            showFeedback("Registro excluído com sucesso.");
            await load();
        } catch (error) {
            deleteModal.close();
            showFeedback(error.message, "danger");
        }
    });

    searchInput.addEventListener("input", render);

    await load();

    return {
        render,
        reload: load,
        me,
        showFeedback,
        getSelected: () => selected,
        requireSelection
    };
}

export function fillSelect(select, list, getLabel, placeholder = "Selecione...") {
    select.innerHTML = "";
    select.add(new Option(placeholder, ""));
    list.forEach((item) => select.add(new Option(getLabel(item), item.id)));
}