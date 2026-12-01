const equipmentService = require("../services/equipmentService");
const storageService = require("../services/storageService");
const parseId = require("../utils/parseId");

const STATUS = ["ACTIVE", "MAINTENANCE", "INACTIVE"];

function parseEquipmentBody(body) {
    const name = String(body.name || "").trim();
    const patrimony = String(body.patrimony || "").trim();
    const status = String(body.status || "ACTIVE").toUpperCase();
    const categoryId = parseId(body.categoryId);
    const locationId = parseId(body.locationId);
    let acquisitionDate = null;

    if (!name) return { error: "O nome do equipamento é obrigatório." };
    if (!patrimony) return { error: "O número do patrimônio é obrigatório." };
    if (!STATUS.includes(status)) return { error: "Status inválido." };
    if (!categoryId) return { error: "Selecione uma categoria." };
    if (!locationId) return { error: "Selecione um local." };

    if (body.acquisitionDate) {
        acquisitionDate = new Date(body.acquisitionDate);
        if (Number.isNaN(acquisitionDate.getTime())) {
            return { error: "Data de aquisição inválida." };
        }
    }

    return { data: { name, patrimony, status, categoryId, locationId, acquisitionDate } };
}

function handleError(error, res, action) {
    if (error.publicMessage) {
        console.error(`Erro ao ${action} equipamento: `, error.message);
        return res.status(error.status || 500).json({ message: error.publicMessage });
    }
    if (error.code === "P2025") {
        return res.status(404).json({ message: "Equipamento não encontrado." });
    }
    if (error.code === "P2002") {
        return res.status(409).json({ message: "Já existe um equipamento com esse patrimônio." });
    }
    if (error.code === "P2003" && action === "excluir") {
        return res.status(409).json({ message: "Não é possível excluir: existem ordens de serviço vinculadas a este equipamento." });
    }
    if (error.code === "P2003") {
        return res.status(400).json({ message: "Categoria ou local informado não existe." });
    }
    console.error(`Erro ao ${action} equipamento: `, error);
    res.status(500).json({ message: `Erro ao ${action} equipamento.` });
}

async function getAllEquipments(req, res) {
    try {
        const equipments = await equipmentService.getAllEquipments();
        res.json(equipments);
    } catch (error) {
        handleError(error, res, "buscar");
    }
}

async function getEquipmentById(req, res) {
    try {
        const id = parseId(req.params.id);
        if (!id) return res.status(400).json({ message: "ID inválido." });

        const equipment = await equipmentService.getEquipmentById(id);
        if (!equipment) return res.status(404).json({ message: "Equipamento não encontrado." });

        res.json(equipment);
    } catch (error) {
        handleError(error, res, "buscar");
    }
}

async function getEquipmentHistory(req, res) {
    try {
        const id = parseId(req.params.id);
        if (!id) return res.status(400).json({ message: "ID inválido." });

        const equipment = await equipmentService.getEquipmentById(id);
        if (!equipment) return res.status(404).json({ message: "Equipamento não encontrado." });

        const history = await equipmentService.getEquipmentHistory(id);
        res.json({ equipment, history });
    } catch (error) {
        handleError(error, res, "buscar histórico do");
    }
}

async function uploadEquipmentPhoto(req, res) {
    try {
        const id = parseId(req.params.id);
        if (!id) return res.status(400).json({ message: "ID inválido." });

        const equipment = await equipmentService.getEquipmentById(id);
        if (!equipment) return res.status(404).json({ message: "Equipamento não encontrado." });

        const photoUrl = await storageService.uploadEquipmentPhoto(id, req.file);
        const updated = await equipmentService.updateEquipmentPhoto(id, photoUrl);

        if (equipment.photoUrl) {
            await storageService.removePhoto(equipment.photoUrl);
        }

        console.log(`Foto atualizada para o equipamento ${id}`);
        res.json(updated);
    } catch (error) {
        if (!error.publicMessage && !error.code) {
            error.status = 502;
            error.publicMessage = "Não foi possível salvar a foto no Supabase Storage.";
        }
        handleError(error, res, "enviar foto do");
    }
}

async function createEquipment(req, res) {
    try {
        const { data, error } = parseEquipmentBody(req.body);
        if (error) return res.status(400).json({ message: error });

        const equipment = await equipmentService.createEquipment(data);
        res.status(201).json(equipment);
    } catch (error) {
        handleError(error, res, "criar");
    }
}

async function updateEquipment(req, res) {
    try {
        const id = parseId(req.params.id);
        if (!id) return res.status(400).json({ message: "ID inválido." });

        const { data, error } = parseEquipmentBody(req.body);
        if (error) return res.status(400).json({ message: error });

        const equipment = await equipmentService.updateEquipment(id, data);
        res.json(equipment);
    } catch (error) {
        handleError(error, res, "atualizar");
    }
}

async function deleteEquipment(req, res) {
    try {
        const id = parseId(req.params.id);
        if (!id) return res.status(400).json({ message: "ID inválido." });

        const deleted = await equipmentService.deleteEquipment(id);

        if (deleted.photoUrl) {
            await storageService.removePhoto(deleted.photoUrl).catch(() => {});
        }

        res.status(204).send();
    } catch (error) {
        handleError(error, res, "excluir");
    }
}

module.exports = {
    getAllEquipments,
    getEquipmentById,
    getEquipmentHistory,
    createEquipment,
    updateEquipment,
    uploadEquipmentPhoto,
    deleteEquipment
};