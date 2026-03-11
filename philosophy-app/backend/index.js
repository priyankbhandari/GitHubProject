import express from 'express';
import cors from 'cors';
import usersRouter from './routes/users.js';
import lessonsRouter from './routes/lessons.js';

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

app.use('/api/users', usersRouter);
app.use('/api/lessons', lessonsRouter);

app.listen(PORT, () => {
  console.log(`Philosophy API running on http://localhost:${PORT}`);
});
