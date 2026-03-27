/**
 * Mantis API — Entry Point
 *
 * WHY THIS FILE EXISTS:
 * This is where our Express app starts. Every web server needs an entry point
 * that says "listen on this port for incoming requests."
 *
 * WHY EXPRESS?
 * Express is a lightweight Node.js web framework. It handles the low-level
 * HTTP stuff (parsing requests, sending responses) so we can focus on
 * business logic. Used by Netflix, IBM, and thousands of companies.
 */

const app = require('./app');

// WHY PROCESS.ENV.PORT?
// We NEVER hardcode port numbers. In production (Docker, Kubernetes),
// the environment injects the port. Locally it falls back to 3000.
// This is 12-factor app methodology — config via environment.
const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, () => {
    console.log(`
  ╔════════════════════════════════════╗
  ║   🦐 Mantis API                   ║
  ║   Port    : ${PORT}                  ║
  ║   Env     : ${process.env.NODE_ENV || 'development'}          ║
  ║   Status  : Online                 ║
  ╚════════════════════════════════════╝
  `);
});

// WHY GRACEFUL SHUTDOWN?
// When Kubernetes stops a pod (SIGTERM signal), we want to finish any
// in-flight requests before shutting down. This prevents dropped requests.
// Without this, Kubernetes kills the process and users get 502 errors.
process.on('SIGTERM', () => {
    console.log('SIGTERM received — gracefully shutting down...');
    server.close(() => {
        console.log('Server closed. Exiting.');
        process.exit(0);
    });
});

process.on('SIGINT', () => {
    console.log('SIGINT received — shutting down...');
    server.close(() => process.exit(0));
});

module.exports = server;
