# StockMaster Server - Inventory Management Backend

A comprehensive Node.js backend API for inventory management with multi-warehouse support, stock operations, and real-time tracking.

## 🚀 Features

### Core Functionality
- **Multi-Warehouse Management** - Support for multiple warehouses with hierarchical location system
- **Product Management** - Complete CRUD operations with SKU tracking and categorization
- **Stock Operations** - Receipt, Delivery, Transfer, and Adjustment operations
- **Real-time Stock Tracking** - Automatic stock level updates with move history
- **Dashboard Analytics** - KPIs, low stock alerts, and operation summaries
- **User Authentication** - JWT-based auth with role-based access control
- **Password Recovery** - OTP-based password reset with email delivery

### Technical Features
- **RESTful API** - Clean, consistent API design with proper HTTP methods
- **Input Validation** - Comprehensive validation using express-validator
- **Security** - Helmet.js, CORS, rate limiting, and JWT authentication
- **Database** - SQLite with WAL mode for better concurrency
- **Email Service** - Nodemailer integration for OTP delivery
- **Error Handling** - Centralized error handling with detailed messages
- **Logging** - Morgan HTTP request logging
- **Performance** - Gzip compression and optimized database queries

## 📋 Table of Contents

- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Installation](#-installation)
- [Configuration](#-configuration)
- [Database Schema](#-database-schema)
- [API Documentation](#-api-documentation)
- [Scripts](#-scripts)
- [Security](#-security)
- [Testing](#-testing)

## 🛠 Tech Stack

| Category | Technology | Version |
|----------|-----------|---------|
| Runtime | Node.js | 18+ |
| Framework | Express.js | 5.1.0 |
| Database | SQLite3 | - |
| DB Driver | better-sqlite3 | 12.4.5 |
| Authentication | jsonwebtoken | 9.0.2 |
| Password Hash | bcryptjs | 3.0.3 |
| Email | nodemailer | 7.0.10 |
| Validation | express-validator | 7.3.1 |
| Security | helmet | 8.1.0 |
| Rate Limiting | express-rate-limit | 8.2.1 |
| CORS | cors | 2.8.5 |
| Compression | compression | 1.8.1 |
| Logging | morgan | 1.10.1 |

## 📁 Project Structure

```
server/
├── database/
│   └── stockmaster.db          # SQLite database file
├── src/
│   ├── config/
│   │   ├── database.js         # Database connection
│   │   ├── email.js            # Email configuration
│   │   ├── env.js              # Environment variables
│   │   └── jwt.js              # JWT utilities
│   ├── controllers/
│   │   ├── authController.js   # Authentication logic
│   │   ├── dashboardController.js
│   │   ├── operationController.js
│   │   ├── productController.js
│   │   ├── stockController.js
│   │   └── warehouseController.js
│   ├── middleware/
│   │   ├── auth.js             # JWT authentication
│   │   ├── errorHandler.js     # Global error handler
│   │   ├── rateLimiter.js      # Rate limiting configs
│   │   └── validation.js       # Input validation rules
│   ├── models/
│   │   ├── init.js             # Database initialization
│   │   └── schema.sql          # Database schema
│   ├── routes/
│   │   ├── auth.js
│   │   ├── dashboard.js
│   │   ├── operations.js
│   │   ├── products.js
│   │   ├── stock.js
│   │   └── warehouses.js
│   ├── utils/
│   │   ├── asyncHandler.js     # Async error wrapper
│   │   ├── constants.js        # App constants
│   │   ├── emailService.js     # Email utilities
│   │   └── helpers.js          # Helper functions
│   └── app.js                  # Express app configuration
├── .env                        # Environment variables
├── .env.example                # Environment template
├── package.json
├── seed.js                     # Database seeding script
└── server.js                   # Entry point
```

## 🔧 Installation

### Prerequisites
- Node.js 18 or higher
- npm or yarn

### Steps

1. **Clone and navigate to server directory**
   ```bash
   cd server
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Setup environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Initialize database** (automatic on first run)
   ```bash
   npm start
   ```

5. **Seed database with test data** (optional)
   ```bash
   npm run seed
   ```

## ⚙️ Configuration

Create a `.env` file in the server root:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database
DB_PATH=./database/stockmaster.db

# JWT Authentication
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRE=7d

# CORS Configuration
CORS_ORIGINS=http://localhost:3000,http://localhost:5173

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Email Configuration (Optional)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_FROM_NAME=StockMaster
EMAIL_FROM_ADDRESS=your-email@gmail.com
```

### Email Setup

For Gmail:
1. Enable 2-Step Verification
2. Generate App Password at: https://myaccount.google.com/apppasswords
3. Use the 16-character app password in `EMAIL_PASSWORD`

## 🗄️ Database Schema

### Core Tables

#### Users
- User authentication and authorization
- Roles: admin, manager, user

#### Warehouses
- Multi-warehouse support
- Short codes for reference

#### Locations
- Hierarchical location structure within warehouses
- Zone-based organization

#### Products
- Product catalog with SKU tracking
- Category management
- Reorder level monitoring

#### Stock
- Real-time stock levels per location
- Quantity on hand vs available

#### Operations
- Receipt, Delivery, Transfer, Adjustment
- Status tracking: draft, waiting, ready, done, canceled
- Auto-generated references

#### Operation Lines
- Multiple products per operation
- Quantity tracking

#### Move History
- Complete audit trail
- Stock movement tracking

#### OTP Codes
- Password reset functionality
- Expiration and usage tracking

## 📚 API Documentation

### Base URL
```
http://localhost:5000
```

### Authentication

All protected endpoints require JWT token in header:
```
Authorization: Bearer <token>
```

---

### Auth Routes (`/api/auth`)

#### Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

#### Get Current User
```http
GET /api/auth/me
Authorization: Bearer <token>
```

#### Request OTP
```http
POST /api/auth/request-otp
Content-Type: application/json

{
  "email": "user@example.com"
}
```

#### Verify OTP
```http
POST /api/auth/verify-otp
Content-Type: application/json

{
  "email": "user@example.com",
  "otp": "123456"
}
```

#### Reset Password
```http
POST /api/auth/reset-password
Content-Type: application/json

{
  "email": "user@example.com",
  "otp": "123456",
  "newPassword": "newpassword123"
}
```

---

### Product Routes (`/api/products`)

#### Create Product
```http
POST /api/products
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Laptop",
  "sku": "LAP-001",
  "category": "Electronics",
  "unit_of_measure": "Units",
  "per_unit_cost": 50000,
  "reorder_level": 10
}
```

#### Get All Products
```http
GET /api/products?page=1&limit=50&search=laptop&category=Electronics
Authorization: Bearer <token>
```

#### Get Product by ID
```http
GET /api/products/:id
Authorization: Bearer <token>
```

#### Update Product
```http
PUT /api/products/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Gaming Laptop",
  "per_unit_cost": 75000
}
```

#### Delete Product
```http
DELETE /api/products/:id
Authorization: Bearer <token>
```

#### Get Product Stock
```http
GET /api/products/:id/stock
Authorization: Bearer <token>
```

#### Get Categories
```http
GET /api/products/categories
Authorization: Bearer <token>
```

---

### Warehouse Routes (`/api/warehouses`)

#### Create Warehouse
```http
POST /api/warehouses
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Main Warehouse",
  "short_code": "MW",
  "address": "Mumbai, India"
}
```

#### Get All Warehouses
```http
GET /api/warehouses
Authorization: Bearer <token>
```

#### Get Warehouse by ID
```http
GET /api/warehouses/:id
Authorization: Bearer <token>
```

#### Update Warehouse
```http
PUT /api/warehouses/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Updated Warehouse",
  "address": "New Address"
}
```

#### Create Location
```http
POST /api/warehouses/:id/locations
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Zone A"
}
```

#### Get Warehouse Locations
```http
GET /api/warehouses/:id/locations
Authorization: Bearer <token>
```

---

### Stock Routes (`/api/stock`)

#### Get All Stock
```http
GET /api/stock
Authorization: Bearer <token>
```

#### Get Low Stock Alerts
```http
GET /api/stock/alerts
Authorization: Bearer <token>
```

#### Update Stock
```http
PUT /api/stock/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "quantity": 100
}
```

---

### Operations Routes (`/api/operations`)

#### Create Operation
```http
POST /api/operations
Authorization: Bearer <token>
Content-Type: application/json

{
  "type": "receipt",
  "products": [
    {
      "product_id": 1,
      "quantity": 100
    }
  ],
  "to_location_id": 1,
  "contact": "Supplier ABC",
  "responsible": "John Doe",
  "schedule_date": "2025-11-30"
}
```

**Operation Types:**
- `receipt` - Incoming stock from suppliers
- `delivery` - Outgoing stock to customers
- `transfer` - Between warehouse locations
- `adjustment` - Stock count adjustments

#### Get All Operations
```http
GET /api/operations?page=1&limit=50&type=receipt&status=done&search=REC
Authorization: Bearer <token>
```

#### Get Operation by ID
```http
GET /api/operations/:id
Authorization: Bearer <token>
```

#### Update Operation
```http
PUT /api/operations/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "contact": "New Supplier",
  "responsible": "Jane Smith",
  "status": "ready"
}
```

#### Validate Operation
```http
POST /api/operations/:id/validate
Authorization: Bearer <token>
```

**Effect:** Executes stock movement and marks operation as `done`

#### Cancel Operation
```http
POST /api/operations/:id/cancel
Authorization: Bearer <token>
```

#### Get Move History
```http
GET /api/operations/move-history?page=1&limit=50&search=laptop
Authorization: Bearer <token>
```

---

### Dashboard Routes (`/api/dashboard`)

#### Get Statistics
```http
GET /api/dashboard/stats
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "totalProducts": 150,
    "lowStock": 12,
    "outOfStock": 3,
    "pendingReceipts": 5,
    "pendingDeliveries": 8,
    "scheduledTransfers": 2
  }
}
```

#### Get Operations Summary
```http
GET /api/dashboard/operations
Authorization: Bearer <token>
```

---

## 🎯 Scripts

```bash
# Start production server
npm start

# Start development server with auto-reload
npm run dev

# Seed database with test data
npm run seed
```

### Seed Data

The seed script creates:
- 5 users (admin, managers, users)
- 4 warehouses with 32 locations
- 25 products across 5 categories
- 80 operations (receipts, deliveries, transfers, adjustments)
- 50+ move history records
- Realistic stock distribution

**Login Credentials:**
- Email: `admin@stockmaster.com`
- Password: `password123`

## 🔒 Security

### Implemented Security Measures

1. **Helmet.js** - Sets security HTTP headers
2. **CORS** - Configurable cross-origin resource sharing
3. **Rate Limiting**
   - General API: 100 requests per 15 minutes
   - Auth endpoints: 5 requests per 15 minutes
   - OTP requests: 3 requests per 15 minutes
4. **JWT Authentication** - Secure token-based auth
5. **Password Hashing** - bcryptjs with salt rounds
6. **Input Validation** - express-validator on all inputs
7. **SQL Injection Prevention** - Prepared statements
8. **XSS Protection** - Input sanitization

### Best Practices

- Never commit `.env` file
- Use strong JWT secrets in production
- Enable HTTPS in production
- Regularly rotate JWT secrets
- Monitor rate limit violations
- Use environment variables for sensitive data

## 🧪 Testing

### Manual Testing

Test all endpoints using the provided curl commands or tools like Postman.

### Load Testing

The repository includes a load testing script:

```bash
node load-test.js
```

Features:
- Concurrent request testing
- Performance metrics
- Success/failure tracking
- Response time analysis

### Database Testing

Verify database integrity:

```bash
sqlite3 database/stockmaster.db

-- Check record counts
SELECT COUNT(*) FROM users;
SELECT COUNT(*) FROM products;
SELECT COUNT(*) FROM operations;

-- Check relationships
SELECT p.name, l.name, s.quantity_on_hand 
FROM stock s 
JOIN products p ON s.product_id = p.id 
JOIN locations l ON s.location_id = l.id 
LIMIT 10;
```

## 📊 Key Features Explained

### Stock Operations Workflow

1. **Draft** → Create operation with products
2. **Waiting/Ready** → Optional intermediate states
3. **Validate** → Execute stock movement
4. **Done** → Complete with move history

### Automatic Reference Generation

Operations get auto-generated references:
- Receipts: `REC/00001`
- Deliveries: `DEL/00001`
- Transfers: `TRF/00001`
- Adjustments: `ADJ/00001`

### Stock Movement Logic

- **Receipt**: Vendor → To Location
- **Delivery**: From Location → Customer
- **Transfer**: From Location → To Location
- **Adjustment**: Quantity reconciliation

### Move History Tracking

Every validated operation creates move history records for:
- Audit trail
- Compliance
- Analytics
- Troubleshooting

## 🚦 Error Handling

### Standard Response Format

**Success:**
```json
{
  "success": true,
  "data": { ... },
  "message": "Operation successful"
}
```

**Error:**
```json
{
  "success": false,
  "message": "Error description",
  "errors": [ ... ]
}
```

### HTTP Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request / Validation Error
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `429` - Too Many Requests
- `500` - Internal Server Error

## 🔄 Database Migrations

The database is automatically initialized on first run with `schema.sql`.

To reset database:
```bash
rm database/stockmaster.db
npm start  # Recreates database
npm run seed  # Optional: Populate with test data
```

## 📝 Environment Variables Reference

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| PORT | No | 5000 | Server port |
| NODE_ENV | No | development | Environment mode |
| JWT_SECRET | Yes | - | JWT signing key |
| JWT_EXPIRE | No | 7d | Token expiration |
| DB_PATH | No | ./database/stockmaster.db | Database path |
| CORS_ORIGINS | No | localhost:3000 | Allowed origins |
| EMAIL_HOST | No | - | SMTP host |
| EMAIL_PORT | No | 587 | SMTP port |
| EMAIL_USER | No | - | Email username |
| EMAIL_PASSWORD | No | - | Email password |


## 👥 Authors

Team Twisted Minds

## 🙏 Acknowledgments

Built with modern Node.js best practices and industry-standard security measures.

---

**Built for Odoo-SPIT Hackathon** | **StockMaster Team Twisted Minds**
