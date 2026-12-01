const { createClient } = require("@supabase/supabase-js");

const BUCKET = process.env.SUPABASE_BUCKET || "equipment-photos";

let client = null;

function getClient() {
    if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
        const error = new Error("Supabase Storage não configurado.");
        error.status = 500;
        error.publicMessage = "Upload de fotos não configurado no servidor.";
        throw error;
    }

    if (!client) {
        client = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
            auth: { persistSession: false }
        });
    }

    return client;
}

function pathFromUrl(url) {
    const marker = `/storage/v1/object/public/${BUCKET}/`;
    const index = String(url || "").indexOf(marker);
    return index === -1 ? null : url.slice(index + marker.length);
}

async function uploadEquipmentPhoto(equipmentId, file) {
    const supabase = getClient();
    const extension = file.mimetype.split("/")[1].replace("jpeg", "jpg");
    const path = `equipments/${equipmentId}-${Date.now()}.${extension}`;

    const { error } = await supabase.storage
        .from(BUCKET)
        .upload(path, file.buffer, { contentType: file.mimetype, upsert: false });

    if (error) {
        throw error;
    }

    const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
    return data.publicUrl;
}

async function removePhoto(url) {
    const path = pathFromUrl(url);
    if (!path) return;

    const { error } = await getClient().storage.from(BUCKET).remove([path]);

    if (error) {
        console.warn("Não foi possível remover a foto antiga: ", error.message);
    }
}

module.exports = {
    uploadEquipmentPhoto,
    removePhoto
};