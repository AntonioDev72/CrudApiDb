const express = require('express');
const cors = require('cors');
require('dotenv').config();

const usersRouter = require('./routes/users');
const todosRouter = require('./routes/todos');
const todosController = require('./controllers/todosController');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'CRUD API running! See /api/users and /api/todos' });
});


app.use('/api/users', usersRouter);

app.use('/api/todos', todosRouter);


app.get('/api/users/:userId/todos', todosController.getAllTodos);

app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
