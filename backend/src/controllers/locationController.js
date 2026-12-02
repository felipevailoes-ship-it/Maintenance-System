const locationService = require("../services/locationService");
const parseId = require("../utils/parseId");

function parseLocationBody(body) {
    const text = (value) => String(value || "").trim();

    const data = {
        name: text(body.name),
        zipCode: text(body.zipCode).replace(/\D/g, ""),
        street: text(body.street),
        number: text(body.number) || null,
        complement: text(body.complement) || null,
        neighborhood: text(body.neighborhood),
        city: text(body.city),
        state: text(body.state).toUpperCase()
    };

    if (!data.name) return { error: "O nome do local é obrigatório." };
    if (data.zipCode.length !== 8) return { error: "CEP inválido. Informe os 8 dígitos." };
    if (!data.street) return { error: "A rua é obrigatória." };
    if (!data.neighborhood) return { error: "O bairro é obrigatório." };
    if (!data.city) return { error: "A cidade é obrigatória." };
    if (data.state.length !== 2) return { error: "Informe a sigla do estado com 2 letras." };

    return { data };
}

function handleError(error, res, action) {
    if (error.code === "P2025") {
        return res.status(404).json({ message: "Local não encontrado." });
    }
    if (error.code === "P2003") {
        return res.status(409).json({ message: "Não é possível excluir: existem equipamentos vinculados a este local." });
    }
    console.error(`Erro ao ${action} local: `, error);
    res.status(500).json({ message: `Erro ao ${action} local.` });
}

async function getAllLocations(req, res) {
    try {
        const locations = await locationService.getAllLocations();
        res.json(locations);
    } catch (error) {
        handleError(error, res, "buscar");
    }
}

async function getLocationById(req, res) {
    try {
        const id = parseId(req.params.id);
        if (!id) return res.status(400).json({ message: "ID inválido." });

        const location = await locationService.getLocationById(id);
        if (!location) return res.status(404).json({ message: "Local não encontrado." });

        res.json(location);
    } catch (error) {
        handleError(error, res, "buscar");
    }
}

async function createLocation(req, res) {
    try {
        const { data, error } = parseLocationBody(req.body);
        if (error) return res.status(400).json({ message: error });

        const location = await locationService.createLocation(data);
        res.status(201).json(location);
    } catch (error) {
        handleError(error, res, "criar");
    }
}

async function updateLocation(req, res) {
    try {
        const id = parseId(req.params.id);
        if (!id) return res.status(400).json({ message: "ID inválido." });

        const { data, error } = parseLocationBody(req.body);
        if (error) return res.status(400).json({ message: error });

        const location = await locationService.updateLocation(id, data);
        res.json(location);
    } catch (error) {
        handleError(error, res, "atualizar");
    }
}

async function deleteLocation(req, res) {
    try {
        const id = parseId(req.params.id);
        if (!id) return res.status(400).json({ message: "ID inválido." });

        await locationService.deleteLocation(id);
        res.status(204).send();
    } catch (error) {
        handleError(error, res, "excluir");
    }
}

module.exports = {
    getAllLocations,
    getLocationById,
    createLocation,
    updateLocation,
    deleteLocation
};