import { Request, Response } from 'express';
import pool from '../config/db';

// Get All Quests
export const getQuests = async (req: Request, res: Response) => {
    try {
        const result = await pool.query('SELECT * FROM quests ORDER BY order_idx ASC, id DESC');
        res.json(result.rows);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};

// Create New Quest
export const createQuest = async (req: Request, res: Response) => {
    const { title, status, year, xp, description, tags, image, icon, locked, order_idx, inspect_link, repo_link } = req.body;
    try {
        const result = await pool.query(
            `INSERT INTO quests 
       (title, status, year, xp, description, tags, image, icon, locked, order_idx, inspect_link, repo_link) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) RETURNING *`,
            [title, status, year, xp, description, tags || [], image, icon || 'Star', locked || false, order_idx || 0, inspect_link || '', repo_link || '']
        );
        res.status(201).json(result.rows[0]);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};

// Update Quest
export const updateQuest = async (req: Request, res: Response) => {
    const { id } = req.params;
    const { title, status, year, xp, description, tags, image, icon, locked, order_idx, inspect_link, repo_link } = req.body;
    try {
        const result = await pool.query(
            `UPDATE quests 
       SET title = $1, status = $2, year = $3, xp = $4, description = $5, 
           tags = $6, image = $7, icon = $8, locked = $9, order_idx = $10, inspect_link = $11, repo_link = $12
       WHERE id = $13 RETURNING *`,
            [title, status, year, xp, description, tags, image, icon, locked, order_idx, inspect_link, repo_link, id]
        );
        if (result.rows.length === 0) return res.status(404).json({ error: 'Quest not found' });
        res.json(result.rows[0]);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};

// Delete Quest
export const deleteQuest = async (req: Request, res: Response) => {
    const { id } = req.params;
    try {
        const result = await pool.query('DELETE FROM quests WHERE id = $1 RETURNING *', [id]);
        if (result.rows.length === 0) return res.status(404).json({ error: 'Quest not found' });
        res.json({ message: 'Quest deleted successfully' });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};
