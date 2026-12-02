import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';
import routes from './routes/index.js';
import { UPLOAD_DIR } from './middlewares/upload.js';
import { errorHandler, notFound } from './middlewares/errorHandler.js';

export const app = express();

app.use(cors({ origin: env.corsOrigin }));
app.use(express.json());
app.use('/uploads', express.static(UPLOAD_DIR));
app.use('/api', routes);
app.use(notFound);
app.use(errorHandler);
