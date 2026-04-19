import { ReportModel } from '../models/reportModel.js';

export const ReportController = {
  // ✅ TUGAS 1 — GET /api/reports/top-books
  async getTopBooks(req, res) {
    try {
      const topBooks = await ReportModel.getTopBorrowedBooks();
      res.json({
        message: '2 Buku Terpopuler Sepanjang Masa',
        data: topBooks
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
};