import { pool } from '../config/db.js';

export const LoanModel = {
  async createLoan(book_id, member_id, due_date) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const bookCheck = await client.query(
        'SELECT available_copies FROM books WHERE id = $1',
        [book_id]
      );
      if (!bookCheck.rows[0] || bookCheck.rows[0].available_copies <= 0) {
        throw new Error('Buku sedang tidak tersedia (stok habis).');
      }

      await client.query(
        'UPDATE books SET available_copies = available_copies - 1 WHERE id = $1',
        [book_id]
      );

      const loanQuery = `
        INSERT INTO loans (book_id, member_id, due_date)
        VALUES ($1, $2, $3) RETURNING *
      `;
      const result = await client.query(loanQuery, [book_id, member_id, due_date]);

      await client.query('COMMIT');
      return result.rows[0];
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  },

  async getAllLoans() {
    const query = `
      SELECT l.*, b.title as book_title, m.full_name as member_name
      FROM loans l
      JOIN books b ON l.book_id = b.id
      JOIN members m ON l.member_id = m.id
    `;
    const result = await pool.query(query);
    return result.rows;
  },

  // ✅ TUGAS 2 — Kembalikan buku dalam satu transaksi SQL
  async returnLoan(loan_id) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // Cek apakah loan ada dan masih berstatus BORROWED
      const loanCheck = await client.query(
        'SELECT * FROM loans WHERE id = $1',
        [loan_id]
      );
      if (!loanCheck.rows[0]) {
        throw new Error('Data peminjaman tidak ditemukan.');
      }
      if (loanCheck.rows[0].status !== 'BORROWED') {
        throw new Error('Buku ini sudah dikembalikan atau berstatus lain.');
      }

      const book_id = loanCheck.rows[0].book_id;

      // 1. Update status dan return_date di tabel loans
      const updateLoan = await client.query(
        `UPDATE loans
         SET status = 'RETURNED', return_date = CURRENT_DATE
         WHERE id = $1
         RETURNING *`,
        [loan_id]
      );

      // 2. Kembalikan stok available_copies di tabel books
      await client.query(
        'UPDATE books SET available_copies = available_copies + 1 WHERE id = $1',
        [book_id]
      );

      await client.query('COMMIT');
      return updateLoan.rows[0];
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
};