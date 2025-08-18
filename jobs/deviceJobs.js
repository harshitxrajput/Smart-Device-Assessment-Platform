import cron from 'node-cron';
import deviceModel from '../models/deviceModel.js';

cron.schedule("0 * * * *", async () => {
    try{
        const now = new Date();
        const cutoff = new Date(now.getTime() - 24 * 60 * 60 * 1000);

        const result = await deviceModel.updateMany(
            { last_active_at: { $lt: cutoff }, status: "active" },
            { $set: { status: "inactive" } }
        );

        console.log(`Auto-deactivated ${result.modifiedCount} devices`);
    }
    catch(err){
        console.log("Error in deactivate device: ", err.message);
    }
})