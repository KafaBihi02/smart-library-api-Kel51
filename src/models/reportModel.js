import { pool } from '../config/db.js';

export const ReportModel = {
  // ✅ TUGAS 1 — Top 2 buku yang paling sering dipinjam sepanjang masa
  async getTopBorrowedBooks() {
    const query = `
      SELECT
        b.id,
        b.title,
        b.isbn,
        b.available_copies,
        b.total_copies,
        a.name   AS author_name,
        c.name   AS category_name,
        COUNT(l.id) AS total_borrowed
      FROM loans l
      JOIN books b      ON l.book_id      = b.id
      LEFT JOIN authors    a ON b.author_id    = a.id
      LEFT JOIN categories c ON b.category_id  = c.id
      GROUP BY b.id, b.title, b.isbn, b.available_copies, b.total_copies,
               a.name, c.name
      ORDER BY total_borrowed DESC
      LIMIT 2
    `;
    const result = await pool.query(query);
    return result.rows;
  }
};