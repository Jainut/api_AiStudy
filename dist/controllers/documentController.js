import { DocumentService } from '../services/documentService.js';
const documentService = new DocumentService();
export class DocumentController {
    async create(req, res) {
        const document = await documentService.create(req.user.id, req.body.chatId, req.body.type, req.body.title, req.body.source);
        res.status(201).json({ document });
    }
    async exportPdf(req, res) {
        const buffer = await documentService.toPdf(String(req.params.id), req.user.id);
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename=documento.pdf');
        res.send(buffer);
    }
    async exportDocx(req, res) {
        const buffer = await documentService.toDocx(String(req.params.id), req.user.id);
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
        res.setHeader('Content-Disposition', 'attachment; filename=documento.docx');
        res.send(buffer);
    }
}
