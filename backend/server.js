const { env, validateEnv } = require('./config/env');
const connectDB = require('./config/db');
const createApp = require('./app');

const startServer = async () => {
  try {
    validateEnv();
    await connectDB();
    console.log('Connected to MongoDB successfully.');

    const app = createApp();
    const server = app.listen(env.PORT, () => {
      console.log(`SchemeSaathi backend running on port ${env.PORT} (${env.NODE_ENV})`);
    });

    const shutdown = (signal) => {
      console.log(`Received ${signal}. Shutting down gracefully...`);
      server.close(() => {
        process.exit(0);
      });
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
  } catch (err) {
    console.error('Failed to start SchemeSaathi backend:', err.message);
    process.exit(1);
  }
};

startServer();
