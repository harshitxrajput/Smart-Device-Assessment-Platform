import express from 'express';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import rateLimit from 'express-rate-limit';
import connectToDB from './lib/connectDB.js';
dotenv.config();

import './jobs/deviceJobs.js';

import authRoutes from './routes/auth.routes.js';
import deviceRoutes from './routes/device.routes.js';

const app = express();
const PORT = process.env.PORT;

// Limiting the rates of requests for each user to 100/min
const limiter = rateLimit({
    windowMs: 60*1000,
    max: 100,
    message: {
        success: false,
        message: "Too many requests, please try again later"
    },
    standardHeaders: true,
    legacyHeaders: true
});
app.use(limiter);

//Required packages for interacting with the frontend(POSTMAN) and backend
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

//routes
app.use('/api/auth', authRoutes);
app.use('/api/devices', deviceRoutes);

app.listen(PORT, async () => {
    console.log(`Server is running on http://localhost:${PORT}`);
    await connectToDB();
})

export default app;