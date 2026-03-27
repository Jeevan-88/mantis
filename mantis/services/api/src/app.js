/**
 * Mantis API — Express App Configuration
 *
 * WHY SEPARATE app.js FROM index.js?
 * Best practice: keep the "app setup" separate from "server startup."
 * This way, in tests you can import the app without starting a real server.
 * Companies like Stripe and Shopify do this.
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const healthRoutes = require('./routes/health');
const environmentRoutes = require('./routes/environments');

const app = express();

// --- MIDDLEWARE ---
// WHY HELMET? Sets secure HTTP headers automatically.
// Prevents clickjacking, XSS, content sniffing attacks.
// One line of code = many security vulnerabilities blocked.
app.use(helmet());

// WHY CORS? 
// Our frontend (Next.js on port 3001) talks to backend (port 3000).
// Browsers block cross-origin requests by default (CORS policy).
// This middleware tells the browser: "yes, this origin is allowed."
app.use(cors({
    origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3001'],
    credentials: true,
}));

// WHY MORGAN?
// Every HTTP request gets logged: method, URL, status, response time.
// In production, these logs flow to Loki (our log aggregation system).
// Without logs, debugging production issues is nearly impossible.
app.use(morgan('combined'));

// WHY express.json()?
// Parses incoming request bodies as JSON automatically.
// Without this, req.body would be undefined for POST requests.
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// --- ROUTES ---
// WHY ROUTE PREFIXES?
// Versioned APIs (/api/v1/) let you change the API without breaking
// existing clients. If you release v2, v1 still works for old clients.
app.use('/health', healthRoutes);
app.use('/api/v1/environments', environmentRoutes);

// --- ROOT ---
app.get('/', (req, res) => {
    res.json({
        service: 'mantis-api',
        version: '1.0.0',
        description: 'Mantis IDP — sees 16 dimensions of your infrastructure',
        docs: '/health',
    });
});

// --- 404 HANDLER ---
// WHY? Every unmatched route returns a clean JSON 404.
// Without this, Express returns an HTML error page — ugly for an API.
app.use((req, res) => {
    res.status(404).json({
        error: 'Not Found',
        message: `Route ${req.method} ${req.url} does not exist`,
    });
});

// --- GLOBAL ERROR HANDLER ---
// WHY the 4-argument function?
// Express knows this is an error handler because it has exactly 4 args.
// Any route that calls next(error) will land here.
// This prevents unhandled errors from crashing the server.
app.use((err, req, res, next) => {
    console.error('Unhandled error:', err.stack);
    res.status(err.status || 500).json({
        error: err.message || 'Internal Server Error',
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    });
});

module.exports = app;
