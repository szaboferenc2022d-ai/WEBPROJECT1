import pool from "../config/db.js";

const UserModel = {
    // Összes felhasználó lekérése az adatbázisból
    async getAll() {
        const [rows] = await pool.query('SELECT * FROM users');
        return rows;
    },

    // Felhasználó lekérése ID alapján
    async getById(id) {
        const [rows] = await pool.query(
            'SELECT * FROM users WHERE id = ?', [id]
        );
        return rows[0];
    },

    // Új felhasználó hozzáadása
    async create(user) {
        const { email, password, name, phone, profileimage, profilimage } = user;
        const [result] = await pool.query(
            'INSERT INTO users (email, password, name, phone, profileimage) VALUES (?, ?, ?, ?, ?)',
            [email, password, name, phone ?? null, profilimage ?? profileimage ?? null]
        );
        return { id: result.insertId, ...user };
    },

    //Felhasználó Frissítése ID alapján
    async update(id, user) {
        const { email, password, name, phone, profileimage, profilimage } = user;
        await pool.query(
            'UPDATE users SET email = ?, password = ?, name = ?, phone = ?, profileimage = ? WHERE id = ?',
            [email, password, name, phone ?? null, profilimage ?? profileimage ?? null, id]
        );
        return { id, ...user };
    },

    // Felhasználó lekérése email alapján
    async getByEmail(email) {
        const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
        return rows[0];
    },

    async updatePassword(id, password) {
        await pool.query('UPDATE users SET password = ? WHERE id = ?', [password, id]);
    },

    // Javítva: valódi SQL frissítés a res.json helyett
    async updateLastLogin(id) {
        await pool.query('UPDATE users SET lastlogin = NOW() WHERE id = ?', [id]);
    }
};

export default UserModel;