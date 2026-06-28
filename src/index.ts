import express from 'express';
import subjectsRouter from './routes/subject';
import cors from 'cors';

const app = express();
const PORT = 8000;

if(!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is not set ');
}

app.use(cors({
  origin: process.env.FRONTEND_URL,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true,
}))

app.use(express.json());

app.use('/api/subjects', subjectsRouter);

app.get('/', (_req, res) => {
  res.json({ message: 'Hello from Express TypeScript server!' });
});

app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});