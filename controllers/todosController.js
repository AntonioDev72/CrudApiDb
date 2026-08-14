

const pool = require('../db/connection');

async function getAllTodos(req, res) {
  try {
    const { userId } = req.params;

    let sql = 'SELECT * FROM todos';
    const params = [];

    if (userId) {
      sql += ' WHERE user_id = ?';
      params.push(userId);
    }
    sql += ' ORDER BY id';

    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error fetching tasks' });
  }
}

async function getTodoById(req, res) {
  try {
    const { id } = req.params;
    const [rows] = await pool.query('SELECT * FROM todos WHERE id = ?', [id]);

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error fetching task' });
  }
}

async function createTodo(req, res) {
  try {
    const { user_id, title, description, is_done } = req.body;

    if (!user_id || !title) {
      return res.status(400).json({ error: 'The "user_id" and "title" fields are required' });
    }

    // Check that the task's owner actually exists before creating it
    const [userRows] = await pool.query('SELECT id FROM users WHERE id = ?', [user_id]);
    if (userRows.length === 0) {
      return res.status(400).json({ error: 'The given user_id does not exist' });
    }

    const [result] = await pool.query(
      'INSERT INTO todos (user_id, title, description, is_done) VALUES (?, ?, ?, ?)',
      [user_id, title, description || null, is_done ? 1 : 0]
    );

    const [rows] = await pool.query('SELECT * FROM todos WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error creating task' });
  }
}

async function updateTodo(req, res) {
  try {
    const { id } = req.params;
    const { title, description, is_done } = req.body;

    if (!title) {
      return res.status(400).json({ error: 'The "title" field is required' });
    }

    const [result] = await pool.query(
      'UPDATE todos SET title = ?, description = ?, is_done = ? WHERE id = ?',
      [title, description || null, is_done ? 1 : 0, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const [rows] = await pool.query('SELECT * FROM todos WHERE id = ?', [id]);
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error updating task' });
  }
}
async function deleteTodo(req, res) {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM todos WHERE id = ?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error deleting task' });
  }
}

module.exports = {
  getAllTodos,
  getTodoById,
  createTodo,
  updateTodo,
  deleteTodo,
};
