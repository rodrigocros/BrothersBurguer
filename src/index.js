const express = require('express');
const swaggerUi = require('swagger-ui-express');
const orderRoutes = require('./routes/orderRoutes');
const authRoutes = require('./routes/authRoutes');
const swaggerDocument = require('./swagger.json');
const { runMigrations } = require('./database/migrate');
require('dotenv').config();

const app = express();

app.use(express.json());

// Routes
app.use('/order', orderRoutes);
app.use('/auth', authRoutes);

// Swagger Documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

const PORT = process.env.PORT || 3000;

async function startServer() {
    await runMigrations();
    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
        console.log(`Swagger available at http://localhost:${PORT}/api-docs`);
    });
}

startServer();

