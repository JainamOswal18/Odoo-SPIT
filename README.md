# StockMaster - Inventory Management System

A comprehensive full-stack inventory management system with multi-warehouse support, real-time stock tracking, and complete operation management capabilities. Built for the Odoo-SPIT Hackathon by Team Twisted Minds.

## Overview

StockMaster is a modern web application designed to streamline warehouse operations, inventory tracking, and stock management across multiple locations. The system provides intuitive interfaces for managing products, handling stock operations (receipts, deliveries, transfers, adjustments), and monitoring inventory levels in real-time.

## Key Features

### Inventory Management
- Multi-warehouse and multi-location support
- Real-time stock tracking with automatic updates
- Product catalog with SKU management and categorization
- Stock level monitoring with low-stock alerts
- Reorder level tracking and notifications

### Stock Operations
- **Receipts** - Incoming stock from suppliers with validation workflow
- **Deliveries** - Outgoing shipments to customers with picking and packing
- **Transfers** - Internal stock movements between warehouses/locations
- **Adjustments** - Stock count reconciliation and damage tracking

### Operational Features
- Complete audit trail with move history
- Dashboard with real-time KPIs and analytics
- Advanced search and filtering across all entities
- Role-based access control (Admin, Manager, User)
- Document status workflow (Draft, Waiting, Ready, Done, Canceled)
- Auto-generated reference numbers for all operations

### User Management
- JWT-based authentication with secure token management
- Password recovery with OTP verification via email
- User profile management
- Session persistence across browser refreshes

<img width="552" height="648" alt="Screenshot From 2025-11-22 15-17-30" src="https://github.com/user-attachments/assets/f61bb3c8-8219-4478-b41d-c119102b2b2d" />

## Tech Stack

### Frontend (Client)
- **Framework**: React 19.2.0 with TypeScript
- **Routing**: React Router DOM 7.9.6
- **Build Tool**: Vite 7.2.4
- **UI Components**: Custom component library with CSS modules
- **Charts**: Recharts 3.4.1 for data visualization
- **Icons**: Lucide React 0.554.0
- **Date Handling**: date-fns 4.1.0
- **Code Quality**: ESLint with TypeScript support

### Backend (Server)
- **Runtime**: Node.js 18+
- **Framework**: Express.js 5.1.0
- **Database**: SQLite3 with better-sqlite3 driver
- **Authentication**: JWT (jsonwebtoken 9.0.2) with bcryptjs 3.0.3
- **Email**: Nodemailer 7.0.10 for OTP delivery
- **Validation**: express-validator 7.3.1
- **Security**: Helmet 8.1.0, CORS, rate limiting
- **Performance**: Compression middleware, WAL mode for database
- **Logging**: Morgan 1.10.1 HTTP request logger

## Project Structure

```
StockMaster/
├── client/                         # Frontend React application
│   ├── public/                     # Static assets
│   ├── src/
│   │   ├── assets/                 # Images, fonts, etc.
│   │   ├── components/             # Reusable UI components
│   │   │   ├── dashboard/          # Dashboard-specific components
│   │   │   │   ├── DashboardCharts.tsx
│   │   │   │   ├── KPICard.tsx
│   │   │   │   ├── OperationsSummary.tsx
│   │   │   │   ├── StockOverview.tsx
│   │   │   │   └── WarehouseInfo.tsx
│   │   │   ├── layout/             # Layout components
│   │   │   │   ├── Header.tsx
│   │   │   │   ├── MainLayout.tsx
│   │   │   │   └── Sidebar.tsx
│   │   │   └── ui/                 # Generic UI components
│   │   │       ├── Badge.tsx
│   │   │       ├── Button.tsx
│   │   │       ├── Card.tsx
│   │   │       ├── Hero.tsx
│   │   │       ├── Input.tsx
│   │   │       └── Spinner.tsx
│   │   ├── context/                # React context providers
│   │   │   └── AuthContext.tsx     # Authentication state management
│   │   ├── pages/                  # Page components
│   │   │   ├── auth/               # Authentication pages
│   │   │   │   ├── AuthPage.tsx
│   │   │   │   ├── Login.tsx
│   │   │   │   ├── Signup.tsx
│   │   │   │   └── ForgotPassword.tsx
│   │   │   ├── Dashboard.tsx       # Main dashboard
│   │   │   ├── Products.tsx        # Product management
│   │   │   ├── Receipts.tsx        # Receipt operations
│   │   │   ├── Deliveries.tsx      # Delivery operations
│   │   │   ├── Transfers.tsx       # Transfer operations
│   │   │   ├── Adjustments.tsx     # Adjustment operations
│   │   │   ├── MoveHistory.tsx     # Stock movement audit
│   │   │   ├── Profile.tsx         # User profile
│   │   │   └── Settings.tsx        # Application settings
│   │   ├── services/               # API integration
│   │   │   └── api.ts              # API client with all endpoints
│   │   ├── styles/                 # Global styles
│   │   │   └── design-tokens.css   # CSS variables and tokens
│   │   ├── types/                  # TypeScript definitions
│   │   │   └── types.ts            # All type definitions
│   │   ├── App.tsx                 # Main application component
│   │   ├── main.tsx                # Application entry point
│   │   └── index.css               # Global CSS
│   ├── eslint.config.js            # ESLint configuration
│   ├── index.html                  # HTML template
│   ├── package.json                # Frontend dependencies
│   ├── tsconfig.json               # TypeScript configuration
│   ├── tsconfig.app.json           # App TypeScript config
│   ├── tsconfig.node.json          # Node TypeScript config
│   └── vite.config.ts              # Vite build configuration
│
└── server/                         # Backend Node.js application
    ├── database/
    │   └── stockmaster.db          # SQLite database file
    ├── src/
    │   ├── config/                 # Configuration modules
    │   │   ├── database.js         # Database connection setup
    │   │   ├── email.js            # Email service configuration
    │   │   ├── env.js              # Environment variables
    │   │   └── jwt.js              # JWT utilities
    │   ├── controllers/            # Business logic handlers
    │   │   ├── authController.js   # Authentication logic
    │   │   ├── dashboardController.js
    │   │   ├── operationController.js
    │   │   ├── productController.js
    │   │   ├── stockController.js
    │   │   └── warehouseController.js
    │   ├── middleware/             # Express middleware
    │   │   ├── auth.js             # JWT authentication
    │   │   ├── errorHandler.js     # Global error handler
    │   │   ├── rateLimiter.js      # Rate limiting configs
    │   │   └── validation.js       # Input validation rules
    │   ├── models/                 # Data models
    │   │   ├── init.js             # Database initialization
    │   │   └── schema.sql          # Database schema
    │   ├── routes/                 # API route definitions
    │   │   ├── auth.js
    │   │   ├── dashboard.js
    │   │   ├── operations.js
    │   │   ├── products.js
    │   │   ├── stock.js
    │   │   └── warehouses.js
    │   ├── utils/                  # Utility functions
    │   │   ├── asyncHandler.js     # Async error wrapper
    │   │   ├── constants.js        # Application constants
    │   │   ├── emailService.js     # Email utilities
    │   │   └── helpers.js          # Helper functions
    │   └── app.js                  # Express app configuration
    ├── .env                        # Environment variables (gitignored)
    ├── .env.example                # Environment template
    ├── package.json                # Backend dependencies
    ├── README.md                   # Server documentation
    ├── seed.js                     # Database seeding script
    └── server.js                   # Application entry point
```

## Installation

### Prerequisites

- Node.js 18 or higher
- npm or yarn package manager
- Git for version control

### Setup Instructions

#### 1. Clone the Repository

```bash
git clone https://github.com/JainamOswal18/Odoo-SPIT.git
cd StockMaster_Team-Twisted-Minds
```

#### 2. Backend Setup

```bash
cd server

# Install dependencies
npm install

# Setup environment variables
cp .env.example .env

# Edit .env with your configuration
# Required: JWT_SECRET, PORT
# Optional: Email configuration for OTP

# Initialize database (automatic on first run)
npm start

# Optional: Seed database with test data
npm run seed
```

#### 3. Frontend Setup

```bash
cd client

# Install dependencies
npm install

# Start development server
npm run dev
```

#### 4. Access the Application

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000
- API Health Check: http://localhost:5000/health

## Configuration

### Backend Environment Variables

Create a `.env` file in the `server/` directory:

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

# Email Configuration (Optional - for OTP)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_FROM_NAME=StockMaster
EMAIL_FROM_ADDRESS=your-email@gmail.com
```

### Frontend Configuration

Update API base URL in `client/src/services/api.ts` if needed:

```typescript
const API_BASE_URL = 'http://localhost:5000/api';
```

## Database Schema

### Core Tables

#### users
User authentication and authorization with role-based access (admin, manager, user)

#### warehouses
Multi-warehouse support with unique short codes for reference

#### locations
Hierarchical location structure within warehouses for zone-based organization

#### products
Product catalog with SKU tracking, categorization, and reorder level monitoring

#### stock
Real-time stock levels per location with quantity on hand vs available tracking

#### operations
Receipt, Delivery, Transfer, and Adjustment operations with status workflow

#### operation_lines
Multiple products per operation with quantity tracking

#### move_history
Complete audit trail for all stock movements

#### otp_codes
Password reset functionality with expiration and usage tracking

## API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication

All protected endpoints require JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

### Available Endpoints

#### Authentication (`/api/auth`)
- `POST /register` - Register new user
- `POST /login` - User login
- `GET /me` - Get current user profile
- `POST /request-otp` - Request password reset OTP
- `POST /verify-otp` - Verify OTP code
- `POST /reset-password` - Reset password with OTP
- `PUT /profile` - Update user profile
- `PUT /change-password` - Change password

#### Products (`/api/products`)
- `GET /products` - Get all products with pagination
- `GET /products/:id` - Get product by ID
- `POST /products` - Create new product
- `PUT /products/:id` - Update product
- `DELETE /products/:id` - Delete product
- `GET /products/:id/stock` - Get product stock across locations
- `GET /products/categories` - Get all categories

#### Warehouses (`/api/warehouses`)
- `GET /warehouses` - Get all warehouses
- `GET /warehouses/:id` - Get warehouse by ID
- `POST /warehouses` - Create new warehouse
- `PUT /warehouses/:id` - Update warehouse
- `GET /warehouses/:id/locations` - Get warehouse locations
- `POST /warehouses/:id/locations` - Create location in warehouse

#### Stock (`/api/stock`)
- `GET /stock` - Get all stock records
- `GET /stock/alerts` - Get low stock alerts
- `PUT /stock/:id` - Update stock quantity

#### Operations (`/api/operations`)
- `GET /operations` - Get all operations with filters
- `GET /operations/:id` - Get operation by ID
- `POST /operations` - Create new operation
- `PUT /operations/:id` - Update operation
- `POST /operations/:id/validate` - Validate and execute operation
- `POST /operations/:id/cancel` - Cancel operation
- `GET /operations/move-history` - Get stock movement history

#### Dashboard (`/api/dashboard`)
- `GET /dashboard/stats` - Get dashboard statistics
- `GET /dashboard/operations` - Get operations summary

For detailed API documentation with request/response examples, see `server/README.md`.

## Usage

### Default Login Credentials (After Seeding)

```
Email: admin@stockmaster.com
Password: password123
```

### Typical Workflows

#### 1. Product Management
1. Navigate to Products page
2. Add new products with SKU, category, and reorder levels
3. View stock levels across all locations
4. Update product details as needed

#### 2. Receipt Processing
1. Navigate to Receipts
2. Create new receipt operation
3. Add products and quantities
4. Specify destination location
5. Validate to execute stock movement

#### 3. Delivery Processing
1. Navigate to Deliveries
2. Create delivery operation
3. Select products from available stock
4. Validate to deduct from inventory

#### 4. Stock Transfer
1. Navigate to Transfers
2. Create transfer operation
3. Specify source and destination locations
4. Add products to transfer
5. Validate to move stock

#### 5. Stock Adjustment
1. Navigate to Adjustments
2. Create adjustment operation
3. Record counted quantities
4. System calculates differences
5. Validate to reconcile stock

## Development

### Frontend Development

```bash
cd client

# Start development server with hot reload
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run linter
npm run lint
```

### Backend Development

```bash
cd server

# Start with nodemon (auto-restart)
npm run dev

# Start production server
npm start

# Seed database with test data
npm run seed
```

### Code Quality

The project uses:
- **TypeScript** for type safety on frontend
- **ESLint** for code linting
- **Prettier** compatible code style
- **CSS Modules** for component styling

## Security Features

### Implemented Security Measures

1. **Helmet.js** - Sets security-related HTTP headers
2. **CORS** - Configurable cross-origin resource sharing
3. **Rate Limiting**
   - General API: 100 requests per 15 minutes
   - Auth endpoints: 5 requests per 15 minutes
   - OTP requests: 3 requests per 15 minutes
4. **JWT Authentication** - Secure token-based authentication
5. **Password Hashing** - bcryptjs with salt rounds
6. **Input Validation** - express-validator on all inputs
7. **SQL Injection Prevention** - Prepared statements
8. **XSS Protection** - Input sanitization

### Security Best Practices

- Never commit `.env` files
- Use strong JWT secrets in production
- Enable HTTPS in production environments
- Regularly rotate JWT secrets
- Monitor rate limit violations
- Use environment variables for all sensitive data

## Testing

### Manual Testing

The seed script creates comprehensive test data:
- 5 users with different roles
- 4 warehouses with 32 locations
- 25 products across 5 categories
- 80 operations of all types
- 50+ move history records

Test all functionality using these pre-populated datasets.

### API Testing

Use tools like Postman, Insomnia, or curl to test API endpoints. Import the API documentation into your preferred tool for comprehensive testing.

## Deployment

### Frontend Deployment

```bash
cd client
npm run build

# Deploy the 'dist' folder to your hosting service
# (Netlify, Vercel, AWS S3, etc.)
```

### Backend Deployment

```bash
cd server

# Set NODE_ENV to production
export NODE_ENV=production

# Start with process manager (PM2 recommended)
pm2 start server.js --name stockmaster-api

# Or use Docker for containerized deployment
```

### Production Checklist

- [ ] Set strong JWT_SECRET
- [ ] Configure production database connection
- [ ] Enable HTTPS/SSL
- [ ] Set up proper CORS origins
- [ ] Configure email service for OTP
- [ ] Set up database backups
- [ ] Configure logging and monitoring
- [ ] Set up error tracking (Sentry, etc.)
- [ ] Enable rate limiting
- [ ] Review and update security headers

## Performance Optimization

### Database
- SQLite with WAL mode for better concurrency
- Indexes on frequently queried columns
- Prepared statements for query optimization

### Backend
- Gzip compression for responses
- Efficient query design with proper joins
- Pagination for large datasets

### Frontend
- Code splitting with React Router
- Lazy loading of components
- Optimized bundle with Vite
- CSS modules for efficient styling

## Troubleshooting

### Common Issues

#### Database Lock Error
SQLite databases can lock. Ensure:
- Only one server instance is running
- Database file has proper permissions
- WAL mode is enabled

#### CORS Errors
Update `CORS_ORIGINS` in `.env` to include your frontend URL.

#### Email OTP Not Working
Verify email configuration in `.env`. For Gmail:
1. Enable 2-Step Verification
2. Generate App Password
3. Use app password in EMAIL_PASSWORD

#### Port Already in Use
Change PORT in server `.env` or client `vite.config.ts`.

## Contributing

This project was built for the Odoo-SPIT Hackathon. For contributions:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## Architecture Decisions

### Why SQLite?
- Zero configuration required
- Perfect for small to medium deployments
- Easy backup and migration
- File-based portability
- Can be upgraded to PostgreSQL/MySQL if needed

### Why React + TypeScript?
- Type safety reduces runtime errors
- Better IDE support and autocomplete
- Scalable component architecture
- Strong ecosystem and community

### Why Express.js?
- Minimal and flexible
- Large middleware ecosystem
- Well-documented and stable
- Easy to extend and customize

## Future Enhancements

Potential features for future versions:
- Barcode scanning support
- Advanced reporting and analytics
- Multi-currency support
- Integration with external ERP systems
- Mobile application
- Real-time notifications with WebSockets
- Advanced user permissions and roles
- Batch operations
- Export to Excel/PDF
- API rate limiting per user

## License

This project is part of the Odoo-SPIT Hackathon submission.

## Authors

**Team Twisted Minds**

## Acknowledgments

- Built for Odoo-SPIT Hackathon
- Inspired by modern ERP and inventory management systems
- Uses industry-standard best practices for security and performance

## Support

For issues, questions, or contributions, please refer to the project repository or contact the development team.

---

**StockMaster** - Complete Inventory Management Solution
