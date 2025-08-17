import mongoose from 'mongoose';

const connectToDB = async () => {
    try{
        const conn = await mongoose.connect(process.env.MONGODB_URI);
        console.log(`MongoDB connected: ${conn.connection.host}`);
    }
    catch(err){
        console.log("Error in connecting to MongoDB: ", err.message);
        process.exit(1);
    }
}

export default connectToDB;