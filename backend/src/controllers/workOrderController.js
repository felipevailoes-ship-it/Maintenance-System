const workOrderService = require("../services/workOrderService");
const parseId = require("../utils/parseId");

const STATUS = ["OPEN", "IN_PROGRESS", "COMPLETED"];
const PRIORITY = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];
const TYPE = ["PREVENTIVE", "CORRECTIVE"];

function parseWorkOrderBody(body) {
    const description = String(body.description || "").trim();
    const status = String(body.status || "OPEN").toUpperCase();
    const priority = String(body.priority || "MEDIUM").toUpperCase();
    const type = String(body.type || "").toUpperCase();
    const equipmentId = parseId(body.equipmentId);
    const technicianId = parseId(body.technicianId);

    if (!equipmentId) return { error: "Selecione um equipamento." };
    if (!technicianId) return { error: "Selecione um técnico." };
    if (!description) return { error: "A descrição é obrigatória." };
    if (!STATUS.includes(status)) return { error: "Status inválido." };
    if (!PRIORITY.includes(priority)) return { error: "Prioridade inválida." };
    if (!TYPE.includes(type)) return { error: "Tipo de manutenção inválido." };

    return { data: { description, status, priority, type, equipmentId, technicianId } };
}

function handleError(error, res, action) {
    if (error.code === "P2025") {
        return res.status(404).json({ message: "Ordem de serviço não encontrada." });
    }
    if (error.code === "P2003") {
        return res.status(400).json({ message: "Equipamento ou técnico informado não existe." });
    }
    console.error(`Erro ao ${action} ordem de serviço: `, error);
    res.status(500).json({ message: `Erro ao ${action} ordem de serviço.` });
}

async function getAllWorkOrders(req, res) {
    try {
        const workOrders = await workOrderService.getAllWorkOrders();
        res.json(workOrders);
    } catch (error) {
        handleError(error, res, "buscar");
    }
}

async function getWorkOrderById(req, res) {
    try {
        const id = parseId(req.params.id);
        if (!id) return res.status(400).json({ message: "ID inválido." });

        const workOrder = await workOrderService.getWorkOrderById(id);
        if (!workOrder) return res.status(404).json({ message: "Ordem de serviço não encontrada." });

        res.json(workOrder);
    } catch (error) {
        handleError(error, res, "buscar");
    }
}

async function createWorkOrder(req, res) {
    try {
        const { data, error } = parseWorkOrderBody(req.body);
        if (error) return res.status(400).json({ message: error });

        const workOrder = await workOrderService.createWorkOrder({
            ...data,
            createdById: req.dbUser.id
        });
        res.status(201).json(workOrder);
    } catch (error) {
        handleError(error, res, "criar");
    }
}

async function updateWorkOrder(req, res) {
    try {
        const id = parseId(req.params.id);
        if (!id) return res.status(400).json({ message: "ID inválido." });

        const { data, error } = parseWorkOrderBody(req.body);
        if (error) return res.status(400).json({ message: error });

        const workOrder = await workOrderService.updateWorkOrder(id, data);
        if (!workOrder) return res.status(404).json({ message: "Ordem de serviço não encontrada." });

        res.json(workOrder);
    } catch (error) {
        handleError(error, res, "atualizar");
    }
}

async function updateWorkOrderStatus(req, res) {
    try {
        const id = parseId(req.params.id);
        if (!id) return res.status(400).json({ message: "ID inválido." });

        const status = String(req.body.status || "").toUpperCase();
        if (!STATUS.includes(status)) return res.status(400).json({ message: "Status inválido." });

        const workOrder = await workOrderService.updateWorkOrder(id, { status });
        if (!workOrder) return res.status(404).json({ message: "Ordem de serviço não encontrada." });

        res.json(workOrder);
    } catch (error) {
        handleError(error, res, "atualizar o status da");
    }
}

async function completeWorkOrder(req, res) {
    try {
        const id = parseId(req.params.id);
        if (!id) return res.status(400).json({ message: "ID inválido." });

        const workOrder = await workOrderService.updateWorkOrder(id, { status: "COMPLETED" });
        if (!workOrder) return res.status(404).json({ message: "Ordem de serviço não encontrada." });

        res.json(workOrder);
    } catch (error) {
        handleError(error, res, "concluir");
    }
}

async function deleteWorkOrder(req, res) {
    try {
        const id = parseId(req.params.id);
        if (!id) return res.status(400).json({ message: "ID inválido." });

        await workOrderService.deleteWorkOrder(id);
        res.status(204).send();
    } catch (error) {
        handleError(error, res, "excluir");
    }
}

module.exports = {
    getAllWorkOrders,
    getWorkOrderById,
    createWorkOrder,
    updateWorkOrder,
    updateWorkOrderStatus,
    completeWorkOrder,
    deleteWorkOrder
};