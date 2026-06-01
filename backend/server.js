require('dotenv').config();
const app = require('./src/app');
const connectDB = require('./src/config/db');

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`\n🚀  Server running on http://localhost:${PORT}`);
    console.log(`📄  API Docs:       http://localhost:${PORT}/api-docs`);
    console.log(`💓  Health check:   http://localhost:${PORT}/health\n`);
  });
});
