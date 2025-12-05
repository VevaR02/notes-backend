const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const { nanoid } = require('nanoid');
const bcrypt = require('bcrypt');
const app = express();
const PORT = 5000;

app.use(cors()); 
app.use(express.json());


const dbConfig = {
    host: 'localhost',
    user: 'root',      
    password: '',      
    database: 'notes_db'
};

async function query(sql, params) {
    const connection = await mysql.createConnection(dbConfig);
    const [results, ] = await connection.execute(sql, params);
    connection.end();
    return results;
}


app.post('/v1/register', async (req, res) => {
    const { name, email, password } = req.body;
    
    if(!name || !email || !password) {
        return res.status(400).json({ status: 'fail', message: 'Data tidak lengkap' });
    }

    try {

        const checkUser = await query('SELECT id FROM users WHERE email = ?', [email]);
        if (checkUser.length > 0) {
            return res.status(400).json({ status: 'fail', message: 'Email sudah terdaftar' });
        }

        const id = `user-${nanoid(16)}`;
        
       
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);
        
        await query('INSERT INTO users (id, name, email, password) VALUES (?, ?, ?, ?)', 
            [id, name, email, hashedPassword]);
        res.json({ status: 'success', message: 'User berhasil dibuat' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ status: 'fail', message: 'Server Error' });
    }
});

app.post('/v1/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const users = await query('SELECT * FROM users WHERE email = ?', [email]);
        
        if (users.length > 0) {
            const user = users[0];
            
            const isMatch = await bcrypt.compare(password, user.password);

            if (isMatch) {
                res.json({ status: 'success', data: { accessToken: user.id, name: user.name } });
            } else {
                res.status(401).json({ status: 'fail', message: 'Password salah' });
            }
        } else {
            res.status(401).json({ status: 'fail', message: 'Email tidak ditemukan' });
        }
    } catch (error) {
        res.status(500).json({ status: 'fail', message: error.message });
    }
});

app.get('/v1/users/me', async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ status: 'fail', message: 'Unauthorized' });

    try {
        const users = await query('SELECT id, name, email FROM users WHERE id = ?', [token]);
        if (users.length > 0) res.json({ status: 'success', data: users[0] });
        else res.status(404).json({ status: 'fail', message: 'User not found' });
    } catch (error) {
        res.status(500).json({ status: 'fail', message: error.message });
    }
});

const checkAuth = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ status: 'fail', message: 'Anda belum login' });
    req.userId = token;
    next();
};


app.post('/v1/notes', checkAuth, async (req, res) => {
    const { title, body } = req.body;
    const id = `note-${nanoid(16)}`;
    
    try {
        await query('INSERT INTO notes (id, title, body, owner_id) VALUES (?, ?, ?, ?)', 
            [id, title, body, req.userId]);
        
        res.json({ 
            status: 'success', 
            data: { id, title, body, archived: false, createdAt: new Date().toISOString() } 
        });
    } catch (error) {
        res.status(500).json({ status: 'fail', message: error.message });
    }
});

app.get('/v1/notes', checkAuth, async (req, res) => {
    const notes = await query('SELECT * FROM notes WHERE owner_id = ? AND archived = 0', [req.userId]);
    const formatted = notes.map(n => ({ ...n, createdAt: n.created_at, ownerId: n.owner_id }));
    res.json({ status: 'success', data: formatted });
});

app.get('/v1/notes/archived', checkAuth, async (req, res) => {
    const notes = await query('SELECT * FROM notes WHERE owner_id = ? AND archived = 1', [req.userId]);
    const formatted = notes.map(n => ({ ...n, createdAt: n.created_at, ownerId: n.owner_id }));
    res.json({ status: 'success', data: formatted });
});

app.get('/v1/notes/:id', checkAuth, async (req, res) => {
    const notes = await query('SELECT * FROM notes WHERE id = ? AND owner_id = ?', [req.params.id, req.userId]);
    if (notes.length > 0) {
        const n = notes[0];
        res.json({ status: 'success', data: { ...n, createdAt: n.created_at, ownerId: n.owner_id } });
    } else {
        res.status(404).json({ status: 'fail', message: 'Note tidak ditemukan' });
    }
});

app.post('/v1/notes/:id/archive', checkAuth, async (req, res) => {
    await query('UPDATE notes SET archived = 1 WHERE id = ? AND owner_id = ?', [req.params.id, req.userId]);
    res.json({ status: 'success', message: 'Note archived' });
});

app.post('/v1/notes/:id/unarchive', checkAuth, async (req, res) => {
    await query('UPDATE notes SET archived = 0 WHERE id = ? AND owner_id = ?', [req.params.id, req.userId]);
    res.json({ status: 'success', message: 'Note unarchived' });
});

app.delete('/v1/notes/:id', checkAuth, async (req, res) => {
    await query('DELETE FROM notes WHERE id = ? AND owner_id = ?', [req.params.id, req.userId]);
    res.json({ status: 'success', message: 'Note deleted' });
});

app.listen(PORT, () => console.log(`Server Backend berjalan di http://localhost:${PORT}`));