import multer from 'multer';
import { AppError } from '../utils/AppError.js';
const allowedTypes = [
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain',
    'image/png',
    'image/jpeg',
    'image/webp',
];
export const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 15 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
        if (!allowedTypes.includes(file.mimetype)) {
            cb(new AppError(400, 'Tipo de arquivo não suportado'));
            return;
        }
        cb(null, true);
    },
});
