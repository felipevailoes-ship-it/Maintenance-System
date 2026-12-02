const multer = require("multer");

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, callback) => {
        if (!ALLOWED_TYPES.includes(file.mimetype)) {
            return callback(new Error("TIPO_INVALIDO"));
        }
        callback(null, true);
    }
}).single("photo");

function uploadPhoto(req, res, next) {
    upload(req, res, (error) => {
        if (!error) {
            if (!req.file) {
                return res.status(400).json({ message: "Envie uma imagem no campo \"photo\"." });
            }
            return next();
        }

        if (error.code === "LIMIT_FILE_SIZE") {
            return res.status(400).json({ message: "A imagem deve ter no máximo 5 MB." });
        }

        if (error.message === "TIPO_INVALIDO") {
            return res.status(400).json({ message: "Formato inválido. Envie JPG, PNG ou WEBP." });
        }

        console.error("Erro no upload: ", error);
        res.status(400).json({ message: "Não foi possível receber a imagem." });
    });
}

module.exports = uploadPhoto;