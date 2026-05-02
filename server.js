const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cors = require('cors');
const morgan = require('morgan');

// Load environment variables
dotenv.config();

const app = express();

// 1. Middlewares
app.use(express.json());
app.use(cors());
app.use(morgan('dev'));

// 2. Import Routes
const reviewRoutes = require('./routes/reviewRoutes');
const authRoutes = require('./routes/authRoutes');

// 3. Use Routes
app.use('/api/auth', authRoutes);
app.use('/api/reviews', reviewRoutes);

// 4. Default Route
app.get('/', (req, res) => {
    res.send('Review & Feedback System API is running...');
});

// 5. Connect to MongoDB
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/review_system';

mongoose.connect(MONGO_URI)
    .then(() => {
        console.log('✅ Connected to MongoDB');
        app.listen(PORT, () => {
            console.log(`🚀 Server running on port ${PORT}`);
        });
    })
    .catch((err) => {
        console.error('❌ MongoDB Connection Error:', err.message);
    });
