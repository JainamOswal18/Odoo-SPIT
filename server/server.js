import app from './src/app.js';
import { config } from './src/config/env.js';
import { initializeDatabase } from './src/models/init.js';

// Initialize database before starting server
initializeDatabase();

// Start server
app.listen(config.port, () => {
    console.log(`Server running on port ${config.port}`);
    console.log(`Environment: ${config.nodeEnv}`);
    console.log(`Health check: http://localhost:${config.port}/health`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
    console.error('❌ Unhandled Promise Rejection:', err);
    process.exit(1);
});