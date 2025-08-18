import mongoose from "mongoose";
import { counterModel } from "./userModel.js";

const deviceLogSchema = new mongoose.Schema({
    device_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "devices",
        required: true
    },

    event: {
        type: "String",
        required: [true, "Event type is required"],
        default: "units_consumed"
    },

    value: {
        type: Number,
        required: [true, "Event value is required"],
        min: [0, "Value cannot be negative"]
    },

    timeStamp: {
        type: Date,
        default: Date.now
    }
}, { timestamps: true });

deviceLogSchema.pre("save", async function (next) {
    if (this.isNew) {
        try {
            const logsCount = await mongoose.model("deviceLogs").countDocuments();

            let counter;
            if (logsCount === 0) {
                counter = await counterModel.findByIdAndUpdate(
                    { _id: "logs" },
                    { $set: { seq: 1 } },
                    { new: true, upsert: true }
                );
            } else {
                counter = await counterModel.findByIdAndUpdate(
                    { _id: "logs" },
                    { $inc: { seq: 1 } },
                    { new: true, upsert: true }
                );
            }

            this.id = "l" + counter.seq;
        } catch (err) {
            return next(err);
        }
    }
    next();
});

const deviceLogModel = mongoose.model('deviceLogs', deviceLogSchema);

export default deviceLogModel;