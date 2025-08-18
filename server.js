import express from 'express';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import connectToDB from './lib/connectDB.js';
dotenv.config();

import authRoutes from './routes/auth.routes.js';
import deviceRoutes from './routes/device.routes.js';

const app = express();
const PORT = process.env.PORT;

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