import { Request, Response } from 'express';
import pool from '../config/db';

export const getSettings = async (req: Request, res: Response) => {
    try {
        const result = await pool.query('SELECT key, value FROM site_settings');
        const settings: any = {};
        result.rows.forEach(row => {
            settings[row.key] = row.value;
        });
        res.json(settings);
    } catch (error) {
        console.error('Error fetching settings:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

export const updateSettings = async (req: Request, res: Response) => {
    const settings = req.body;
    try {
        await pool.query('BEGIN');
        for (const [key, value] of Object.entries(settings)) {
            await pool.query(
                'INSERT INTO site_settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value',
                [key, String(value)]
            );
        }
        await pool.query('COMMIT');

        const result = await pool.query('SELECT key, value FROM site_settings');
        const updatedSettings: any = {};
        result.rows.forEach(row => {
            updatedSettings[row.key] = row.value;
        });
        res.json(updatedSettings);
    } catch (error) {
        await pool.query('ROLLBACK');
        console.error('Error updating settings:', error);
        res.status(500).json({ error: 'Server error' });
    }
};
