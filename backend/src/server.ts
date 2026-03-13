import express, { Request, Response } from 'express';
import cors from 'cors';
import pool from './config/db';
import path from 'path';
import multer from 'multer';
import { authenticateToken } from './middleware/auth';
import { login, setupAdmin } from './controllers/authController';
import { getQuests, createQuest, updateQuest, deleteQuest } from './controllers/questsController';
import { getSkills, createSkill, updateSkill, deleteSkill } from './controllers/skillsController';
import { getSettings, updateSettings } from './controllers/settingsController';

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Multer Setup
const storage = multer.diskStorage({
    destination: (_req, _file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (_req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

// --- API Router ---
const apiRouter = express.Router();

// Main Route (Internal Check)
apiRouter.get('/', (req: Request, res: Response) => {
    res.json({ message: '8-Bit Retro Backend System Online', status: 'active' });
});

// Get Messages (Admin Only)
apiRouter.get('/messages', authenticateToken, async (req: Request, res: Response) => {
    try {
        const result = await pool.query('SELECT * FROM messages ORDER BY created_at DESC');
        res.json(result.rows);
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

// Contact Endpoint
apiRouter.post('/contact', async (req: Request, res: Response) => {
    const { name, email, message } = req.body;
    if (!name || !email || !message) return res.status(400).json({ error: 'System Error: Missing parameters.' });
    try {
        const result = await pool.query('INSERT INTO messages (name, email, message) VALUES ($1, $2, $3) RETURNING *', [name, email, message]);
        res.status(201).json({ success: true, missionId: result.rows[0].id });
    } catch (err: any) {
        res.status(500).json({ error: 'Server downtime detected.' });
    }
});

// Auth
apiRouter.post('/auth/login', login);
apiRouter.post('/auth/setup', setupAdmin);

// Quests
apiRouter.get('/quests', getQuests);
apiRouter.post('/quests', authenticateToken, createQuest);
apiRouter.put('/quests/:id', authenticateToken, updateQuest);
apiRouter.delete('/quests/:id', authenticateToken, deleteQuest);

// Skills
apiRouter.get('/skills', getSkills);
apiRouter.post('/skills', authenticateToken, createSkill);
apiRouter.put('/skills/:id', authenticateToken, updateSkill);
apiRouter.delete('/skills/:id', authenticateToken, deleteSkill);

// Settings
apiRouter.get('/settings', getSettings);
apiRouter.post('/settings', authenticateToken, updateSettings);

// Upload
apiRouter.post('/upload', authenticateToken, upload.single('file'), (req: any, res: Response) => {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    const fileUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    res.json({ url: fileUrl });
});

// Mount the router on BOTH paths for flexibility
app.use('/api', apiRouter);
app.use('/', apiRouter);

// Start checking DB Connection & start server
pool.query('SELECT NOW()', (err, res) => {
    if (err) {
        console.error('CRITICAL WARNING: Database connection failed. Please start PostgreSQL.', err.message);
    } else {
        console.log('Database Connection Sequence: SUCCESS');
    }

    app.listen(port, () => {
        console.log(`Server Terminal running on port ${port}... Ready for commands.`);
    });
});
