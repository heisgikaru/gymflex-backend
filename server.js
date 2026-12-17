require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

// Import Routes
const authRoutes = require('./routes/authRoutes');
const gymRoutes = require('./routes/gymRoutes');
const bookingRoutes = require('./routes/bookingRoutes');

const app = express();

// --- MIDDLEWARE ---
// This completely relaxes CORS so it won't block port 5174 (or any other port)
app.use(cors({
    origin: '*', 
    credentials: true
}));

// Parse incoming JSON payloads
app.use(express.json());


// --- DATABASE CONNECTION ---
mongoose.connect(process.env.MONGO_URI)
    .then((conn) => {
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    })
    .catch((err) => {
        console.error(`MongoDB Connection Error: ${err.message}`);
        process.exit(1);
    });


// --- MOUNT ROUTES ---
app.use('/api/auth', authRoutes);
app.use('/api/gyms', gymRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/payments', require('./routes/paymentRoutes'));

// --- DEFAULT ROUTE ---
app.get('/', (req, res) => {
    res.send('GymFlex API is running securely...');
});


// --- START SERVER ---
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running securely on port ${PORT}`);
});