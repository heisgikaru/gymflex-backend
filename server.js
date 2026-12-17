require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

// Import Routes
const authRoutes = require('./routes/authRoutes');
const gymRoutes = require('./routes/gymRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const paymentRoutes = require('./routes/paymentRoutes');

const app = express();

// --- MIDDLEWARE ---
const allowedOrigins = [
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:5174',
    'http://127.0.0.1:5174'
];

app.use(cors({
    origin: allowedOrigins,
    credentials: true
}));

// Parse incoming JSON payloads
app.use(express.json());

// --- MOUNT ROUTES ---
app.use('/api/auth', authRoutes);
app.use('/api/gyms', gymRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/payments', paymentRoutes);

// --- DEFAULT ROUTE ---
app.get('/', (req, res) => {
    res.send('GymFlex API is running securely...');
});

// --- DATABASE CONNECTION & START SERVER ---
const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGO_URI)
    .then((conn) => {
        console.log(`MongoDB Connected: ${conn.connection.host}`);
        app.listen(PORT, () => {
            console.log(`Server running securely on port ${PORT}`);
        });
    })
    .catch((err) => {
        console.error(`MongoDB Connection Error: ${err.message}`);
        process.exit(1);
    });