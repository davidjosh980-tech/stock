import bcrypt from 'bcryptjs';
import pool from '../config/db.js';
import session from 'express-session';

export const reg = (req, res) => {
    res.render('port/reg');
}

export const register = async (req, res) => {
    try {
        const { email, password } = req.body;
        const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await pool.query(`INSERT INTO users (email, password) VALUES ($1, $2)`, [email, hashedPassword]);
        req.session.user = {
            id: user.id,
            email: user.email
        };
        res.status(201).json({ message: "User created successfully" });
        return res.redirect('/');
    } catch (error) {
        console.error("REGISTER ERROR:", error);
        res.status(500).json({
            message: "Internal server error"
        });
    }
}

export const log = (req, res) => {
    res.render('port/log');
}



export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const result = await pool.query(
            'SELECT * FROM users WHERE email = $1',
            [email]
        );

        const detail = result.rows[0];
        console.log("DETAIL:", detail);

        const correctPassword = await bcrypt.compare(
            password,
            detail.password
        );
        console.log("CORRECT PASSWORD:", correctPassword);

        if (!correctPassword) {
            return res.status(401).send('Invalid email or password');
        }

        req.session.user = {
            id: detail.id,
            email: detail.email
        };

        return res.redirect('/');
    } catch (error) {
        console.error("LOGIN ERROR:", error);
        if (res.headersSent) {
            return;
        }

        return res.status(500).send('An internal server error occurred');
    }
};
