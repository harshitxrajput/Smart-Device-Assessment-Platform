import request from "supertest";
import mongoose from "mongoose";
import app from "../server.js"; // your Express app
import { generateTestToken } from "./testUtils.js";

// Mock Models
import deviceModel from "../models/deviceModel.js";
import userModel from "../models/userModel.js";
import deviceLogModel from "../models/deviceLogModel.js";
import { jest, describe, it, expect, beforeEach, afterEach, beforeAll, afterAll } from "@jest/globals";

jest.mock("../models/deviceModel.js");
jest.mock("../models/userModel.js");
jest.mock("../models/deviceLogModel.js");

let token;

beforeAll(async () => {
    token = generateTestToken("68a227c4a7e701ca0e482471");
    // optionally connect to test DB if integration tests
    await mongoose.connect(process.env.MONGODB_URI);
});

afterAll(async () => {
    await mongoose.connection.close();
    jest.clearAllMocks();
});

describe("Device Controllers with Auth Middleware", () => {
  const mockRes = () => {
    const res = {};
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    return res;
  };

  describe("POST /devices (registerDeviceController)", () => {
    it("registers a new device", async () => {
      const reqBody = { name: "Lamp", type: "light", status: "active" };
      const mockUser = { id: "u1" };
      deviceModel.findOne.mockResolvedValue(null);
      userModel.findById.mockResolvedValue(mockUser);
      deviceModel.create.mockResolvedValue({
        id: "l1",
        name: "Lamp",
        type: "light",
        status: "active",
        last_active_at: null,
        owner_id: mockUser.id,
      });

      const res = await request(app)
        .post("/devices")
        .set("Authorization", `Bearer ${token}`)
        .send(reqBody);

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.device.name).toBe("Lamp");
    });
  });

  describe("GET /devices (getDevicesController)", () => {
        it("fetches all devices", async () => {
            deviceModel.find.mockResolvedValue([{ id: "l1", type: "light" }]);
            
            const res = await request(app)
                .get("/devices")
                .set("Authorization", `Bearer ${token}`)
                .query({ type: "light" });
            
            expect(res.statusCode).toBe(200);
            expect(res.body.success).toBe(true);
            expect(Array.isArray(res.body.devices)).toBe(true);
        });
  });

  describe("PATCH /devices/:id (updateDeviceController)", () => {
    it("updates a device", async () => {
      const mockDevice = { 
        id: "l1", 
        name: "Lamp", 
        type: "light", 
        status: "inactive", 
        save: jest.fn().mockResolvedValue(true),
        last_active_at: null,
        owner_id: "u1"
      };
      deviceModel.findOne.mockResolvedValue(mockDevice);

      const res = await request(app)
        .patch("/devices/l1")
        .set("Authorization", `Bearer ${token}`)
        .send({ name: "Updated Lamp", status: "active" });

      expect(mockDevice.save).toHaveBeenCalled();
      expect(res.statusCode).toBe(200);
      expect(res.body.device.name).toBe("Updated Lamp");
      expect(res.body.device.status).toBe("active");
    });
  });

  describe("DELETE /devices/:id (deleteDeviceController)", () => {
    it("deletes a device", async () => {
      const mockDevice = { 
        id: "l1", 
        name: "Lamp", 
        type: "light", 
        status: "inactive", 
        last_active_at: null,
        owner_id: "u1",
        deleteOne: jest.fn().mockResolvedValue(true)
      };
      deviceModel.findOne.mockResolvedValue(mockDevice);

      const res = await request(app)
        .delete("/devices/l1")
        .set("Authorization", `Bearer ${token}`);

      expect(mockDevice.deleteOne).toHaveBeenCalled();
      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });

  describe("POST /devices/:id/heartbeat (updateHeartbeatController)", () => {
    it("records heartbeat", async () => {
      const mockDevice = { 
        id: "l1", 
        status: "inactive", 
        last_active_at: null, 
        save: jest.fn().mockResolvedValue(true)
      };
      deviceModel.findOne.mockResolvedValue(mockDevice);

      const res = await request(app)
        .patch("/devices/l1/heartbeat")
        .set("Authorization", `Bearer ${token}`)
        .send({ status: "active" });

      expect(mockDevice.status).toBe("active");
      expect(mockDevice.last_active_at).toBeInstanceOf(Date);
      expect(mockDevice.save).toHaveBeenCalled();
      expect(res.statusCode).toBe(200);
    });
  });

  describe("POST /devices/:id/logs (createLogEntryController)", () => {
    it("creates a log entry", async () => {
      deviceModel.findOne.mockResolvedValue({ _id: "507f191e810c19729de860ea" });
      deviceLogModel.create.mockResolvedValue({ event: "units_consumed", value: 5 });

      const res = await request(app)
        .post("/devices/l1/logs")
        .set("Authorization", `Bearer ${token}`)
        .send({ event: "units_consumed", value: 5 });

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.log.value).toBe(5);
    });
  });

  describe("GET /devices/:id/logs (fetchLogsController)", () => {
    it("fetches latest logs with limit", async () => {
      deviceModel.findOne.mockResolvedValue({ _id: "507f191e810c19729de860ea" });

      const limitFn = jest.fn().mockResolvedValue([{ value: 10 }, { value: 20 }]);
      const sortFn  = jest.fn().mockReturnValue({ limit: limitFn });
      const selectFn= jest.fn().mockReturnValue({ sort: sortFn });
      deviceLogModel.find.mockReturnValue({ select: selectFn });

      const res = await request(app)
        .get("/devices/l1/logs")
        .set("Authorization", `Bearer ${token}`)
        .query({ limit: 2 });

      expect(limitFn).toHaveBeenCalledWith(2);
      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });

  describe("GET /devices/:id/usage (aggregateUsageController)", () => {
    it("aggregates usage over 24h", async () => {
      deviceModel.findOne.mockResolvedValue({ _id: "507f191e810c19729de860ea" });
      deviceLogModel.aggregate.mockResolvedValue([{ totalUsage: 42 }]);

      const res = await request(app)
        .get("/devices/l1/usage")
        .set("Authorization", `Bearer ${token}`)
        .query({ range: "24h" });

      expect(deviceLogModel.aggregate).toHaveBeenCalled();
      expect(res.statusCode).toBe(200);
      expect(res.body.total_units_last_24h).toBe(42);
    });
  });
});
