# Smart Device Management RESTful API

A comprehensive RESTful API for managing smart devices with real-time monitoring, usage analytics, and automated device lifecycle management. Built with Node.js, Express, and MongoDB.

## 🚀 Features

- **User Authentication & Authorization** - Secure signup/login with JWT tokens
- **Device Management** - CRUD operations for smart devices
- **Real-time Monitoring** - Device heartbeat tracking and status updates
- **Usage Analytics** - Detailed logs and usage aggregation
- **Automated Lifecycle** - Auto-deactivation of inactive devices
- **Rate Limiting** - Built-in protection against abuse
- **Comprehensive Validation** - Input validation for all endpoints
- **Docker Support** - Containerized deployment ready

## 📋 Table of Contents

- [Tech Stack](#tech-stack)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [API Documentation](#api-documentation)
- [Authentication](#authentication)
- [Device Management](#device-management)
- [Device Analytics](#device-analytics)
- [Testing](#testing)
- [Docker Deployment](#docker-deployment)
- [Project Structure](#project-structure)

## 🛠 Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: express-validator
- **Security**: bcryptjs, express-rate-limit
- **Testing**: Jest, Supertest
- **Automation**: node-cron
- **Containerization**: Docker & Docker Compose

## 📦 Installation

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

### Local Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd smart-device-assessment-platform
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Start MongoDB**
   ```bash
   # Using Docker
   docker run -d -p 27017:27017 --name mongodb mongo:latest
   
   # Or using local MongoDB
   mongod
   ```

5. **Run the application**
   ```bash
   # Development mode
   npm run dev

   # Production mode
   npm start
   ```

## 🔐 Environment Variables

Create a `.env` file in the root directory:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/smart-device-db
JWT_SECRET_KEY=your-super-secret-jwt-key
NODE_ENV=development
```

## 📖 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication Endpoints

#### 1. User Registration
**POST** `/auth/signup`

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully"
}
```

#### 2. User Login
**POST** `/auth/login`

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "securepassword123"
}
```

**Response:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "u1",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user"
  }
}
```

#### 3. User Logout
**GET** `/auth/logout`

**Response:**
```json
{
  "success": true,
  "message": "User logged out successfully"
}
```

## 📱 Device Management

### Device Schema
- **id**: String (auto-generated: d1, d2, ...)
- **name**: String (unique, required)
- **type**: String (light, meter, thermostat, tv, other)
- **status**: String (active, inactive, faulty)
- **last_active_at**: Date
- **owner_id**: String (user ID)

### Device Endpoints

#### 1. Register New Device
**POST** `/devices`

**Headers:**
```
Cookie: jwt=<your-jwt-token>
```

**Request Body:**
```json
{
  "name": "Living Room Light",
  "type": "light",
  "status": "active"
}
```

**Response:**
```json
{
  "success": true,
  "device": {
    "id": "d1",
    "name": "Living Room Light",
    "type": "light",
    "status": "active",
    "last_active_at": null,
    "owner_id": "u1"
  }
}
```

#### 2. Get All Devices
**GET** `/devices`

**Query Parameters:**
- `type` (optional): Filter by device type
- `status` (optional): Filter by status

**Example:** `/devices?type=light&status=active`

**Response:**
```json
{
  "success": true,
  "devices": [
    {
      "id": "d1",
      "name": "Living Room Light",
      "type": "light",
      "status": "active",
      "last_active_at": "2024-01-15T10:30:00.000Z",
      "owner_id": "u1"
    }
  ]
}
```

#### 3. Update Device
**PATCH** `/devices/:id`

**Request Body:**
```json
{
  "name": "Updated Device Name",
  "status": "inactive",
  "type": "thermostat"
}
```

**Response:**
```json
{
  "success": true,
  "device": {
    "id": "d1",
    "name": "Updated Device Name",
    "type": "thermostat",
    "status": "inactive",
    "last_active_at": "2024-01-15T10:30:00.000Z",
    "owner_id": "u1"
  }
}
```

#### 4. Delete Device
**DELETE** `/devices/:id`

**Response:**
```json
{
  "success": true,
  "message": "Device deleted successfully",
  "deletedDevice": {
    "id": "d1",
    "name": "Updated Device Name",
    "type": "thermostat",
    "status": "inactive",
    "last_active_at": "2024-01-15T10:30:00.000Z",
    "owner_id": "u1"
  }
}
```

#### 5. Update Device Heartbeat
**POST** `/devices/:id/heartbeat`

**Request Body:**
```json
{
  "status": "active"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Device heartbeat recorded",
  "last_active_at": "2024-01-15T11:00:00.000Z"
}
```

## 📊 Device Analytics

### Device Log Schema
- **id**: String (auto-generated: l1, l2, ...)
- **device_id**: ObjectId (reference to device)
- **event**: String (default: "units_consumed")
- **value**: Number (usage value)
- **timeStamp**: Date

### Analytics Endpoints

#### 1. Create Log Entry
**POST** `/devices/:id/logs`

**Request Body:**
```json
{
  "event": "units_consumed",
  "value": 5.5
}
```

**Response:**
```json
{
  "success": true,
  "message": "Log successfully created",
  "log": {
    "id": "l1",
    "device_id": "d1",
    "event": "units_consumed",
    "value": 5.5,
    "timeStamp": "2024-01-15T11:00:00.000Z"
  }
}
```

#### 2. Fetch Device Logs
**GET** `/devices/:id/logs`

**Query Parameters:**
- `limit` (optional): Number of logs to return (default: 10)

**Example:** `/devices/d1/logs?limit=5`

**Response:**
```json
{
  "success": true,
  "logs": [
    {
      "id": "l5",
      "event": "units_consumed",
      "value": 3.2,
      "timeStamp": "2024-01-15T15:00:00.000Z"
    },
    {
      "id": "l4",
      "event": "units_consumed",
      "value": 4.1,
      "timeStamp": "2024-01-15T14:00:00.000Z"
    }
  ]
}
```

#### 3. Get Usage Analytics
**GET** `/devices/:id/usage`

**Query Parameters:**
- `range`: Time range for analytics (format: "24h" or "7d")

**Example:** `/devices/d1/usage?range=24h`

**Response:**
```json
{
  "success": true,
  "device_id": "d1",
  "total_units_last_24h": 45.7
}
```

## 🧪 Testing

### Run Tests
```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test -- --watch

# Run tests with coverage
npm run test -- --coverage
```

### Test Coverage
The project includes comprehensive tests for:
- Device controllers
- Authentication flow
- API endpoints
- Validation middleware
- Error handling

## 🐳 Docker Deployment

### Using Docker Compose
```bash
# Build and start services
docker-compose up --build

# Run in detached mode
docker-compose up -d

# Stop services
docker-compose down
```

### Manual Docker Build
```bash
# Build image
docker build -t smart-device-api .

# Run container
docker run -p 5000:5000 --env-file .env smart-device-api
```

## 📁 Project Structure

```
smart-device-assessment-platform/
├── controllers/
│   ├── auth.controller.js      # User authentication logic
│   ├── device.controller.js    # Device CRUD operations
│   └── device.log.controller.js # Device analytics
├── middlewares/
│   ├── handleValidations.js    # Validation error handler
│   └── isLoggedIn.js          # JWT authentication middleware
├── jobs/
│   └── deviceJobs.js          # Automated device lifecycle tasks
├── lib/
│   └── connectDB.js           # MongoDB connection
├── models/
│   ├── deviceLogModel.js      # Device log schema
│   ├── deviceModel.js         # Device schema
│   └── userModel.js           # User schema
├── routes/
│   ├── auth.routes.js         # Authentication routes
│   └── device.routes.js       # Device management routes
├── validations/
│   ├── deviceValidations.js   # Device input validation
│   └── userValidations.js     # User input validation
├── __tests__/                 # Test files
├── server.js                  # Application entry point
├── Dockerfile                 # Docker configuration
├── docker-compose.yml         # Docker services
└── package.json               # Dependencies and scripts
```

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcryptjs for secure password storage
- **Rate Limiting**: 100 requests per minute per IP
- **Input Validation**: Comprehensive validation for all endpoints
- **CORS Ready**: Configurable for frontend integration
- **Environment Variables**: Sensitive data kept in .env

## 🔄 Automated Tasks

- **Device Auto-Deactivation**: Runs every hour to mark devices inactive if no heartbeat for 24+ hours
- **Usage Tracking**: Automatic logging of device usage patterns
- **Health Monitoring**: Real-time device status updates

## 🎯 Error Handling

The API provides consistent error responses:

```json
{
  "success": false,
  "message": "Error description",
  "errors": [] // Validation errors if applicable
}
```

## 📞 Support

For issues or questions, please open an issue on the repository or contact the development team.

## 📄 License

This project is licensed under the ISC License.
