import express from 'express';
import { ReportController } from '../controllers/reportController.js';

const router = express.Router();

// ✅ TUGAS 1 — GET /api/reports/top-books
router.get('/top-books', ReportController.getTopBooks);

export default router;