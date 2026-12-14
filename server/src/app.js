// server/src/app.js
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { config } from './config/env.js';
import routes from './routes/index.js';
import { notFoundHandler, errorHandler } from './middleware/error.middleware.js';

const app = express();

// Behind a proxy (Heroku, Render, nginx), trust X-Forwarded-* so
// rate limiting sees real client IPs.
app.set('trust proxy', 1);

app.use(helmet());
app.use(
  cors({
    origin: config.clientUrl,
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

if (config.isDev) {
  app.use(morgan('dev'));
}

app.use('/api', routes);

// Must be registered AFTER all routes.
app.use(notFoundHandler);
app.use(errorHandler);

export default app;