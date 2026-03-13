import { Request, Response } from 'express';
import pool from '../config/db';

export const getSkills = async (req: Request, res: Response) => {
    try {
        const result = await pool.query('SELECT * FROM skills ORDER BY category, order_idx ASC');
        res.json(result.rows);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};

export const createSkill = async (req: Request, res: Response) => {
    const { category, label, value, order_idx } = req.body;
    try {
        const result = await pool.query(
            `INSERT INTO skills (category, label, value, order_idx) VALUES ($1, $2, $3, $4) RETURNING *`,
            [category, label, value, order_idx || 0]
        );
        res.status(201).json(result.rows[0]);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};

export const updateSkill = async (req: Request, res: Response) => {
    const { id } = req.params;
    const { category, label, value, order_idx } = req.body;
    try {
        const result = await pool.query(
            `UPDATE skills SET category = $1, label = $2, value = $3, order_idx = $4 WHERE id = $5 RETURNING *`,
            [category, label, value, order_idx, id]
        );
        if (result.rows.length === 0) return res.status(404).json({ error: 'Skill not found' });
        res.json(result.rows[0]);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};

export const deleteSkill = async (req: Request, res: Response) => {
    const { id } = req.params;
    try {
        const result = await pool.query('DELETE FROM skills WHERE id = $1 RETURNING *', [id]);
        if (result.rows.length === 0) return res.status(404).json({ error: 'Skill not found' });
        res.json({ message: 'Skill deleted successfully' });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};
