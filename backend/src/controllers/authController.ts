import { Request, Response } from 'express';
import pool from '../config/db';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export const login = async (req: Request, res: Response) => {
    const { username, password } = req.body;

    try {
        const result = await pool.query('SELECT * FROM admin_users WHERE username = $1', [username]);

        if (result.rows.length === 0) {
            return res.status(401).json({ error: 'Auth Failed: Unknown User.' });
        }

        const user = result.rows[0];
        const validPassword = await bcrypt.compare(password, user.password_hash);

        if (!validPassword) {
            return res.status(401).json({ error: 'Auth Failed: Incorrect Password.' });
        }

        // Create JWT token
        const token = jwt.sign(
            { id: user.id, username: user.username },
            process.env.JWT_SECRET || 'fallback_secret_key',
            { expiresIn: '24h' }
        );

        res.json({
            success: true,
            token,
            user: { username: user.username }
        });

    } catch (error: any) {
        console.error('Login error:', error.message);
        res.status(500).json({ error: 'Server authentication error.' });
    }
};

// Setup initial admin user (Only to be used once or via secure script)
export const setupAdmin = async (req: Request, res: Response) => {
    const { username, password, secretKey } = req.body;

    // Basic protection: Require a setup key from valid environment
    if (secretKey !== (process.env.SETUP_KEY || 'init_admin_123')) {
        return res.status(403).json({ error: 'Unauthorized setup attempt.' });
    }

    try {
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        await pool.query(
            'INSERT INTO admin_users (username, password_hash) VALUES ($1, $2)',
            [username, hashedPassword]
        );

        res.status(201).json({ success: true, message: 'Admin user created successfully.' });
    } catch (error: any) {
        if (error.code === '23505') { // Postgres unique violation (duplicate username)
            return res.status(400).json({ error: 'Username already exists.' });
        }
        console.error('Setup error:', error);
        res.status(500).json({ error: 'Failed to setup admin user.' });
    }
};
