const app = require('./app');
const connectDB = require('./config/db');
const env = require('./config/env');

(async () => {
  try {
    await connectDB();
    app.listen(env.port, () => console.log(`API NovaByte prête sur http://localhost:${env.port}/api`));
  } catch (err) {
    console.error('Démarrage impossible :', err.message);
    process.exit(1);
  }
})();
