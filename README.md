# 🏢 Multi-Tenant Real Estate Analytics Dashboard

A comprehensive, secure, and scalable multi-tenant real estate analytics platform with AI-powered investment insights.

## 🏆 Key Features

### 🔐 **Multi-Tenant Architecture**
- **Complete Tenant Isolation**: Each organization's data is completely separated and secure
- **Role-Based Access Control**: Admin, Manager, Analyst, and Viewer roles with granular permissions
- **Scalable SaaS Design**: Ready for deployment as a Software-as-a-Service platform
- **Tenant Management**: Full CRUD operations for tenant administration

### 🤖 **AI-Powered Investment Insights**
- **Hot Investment Detection**: Identifies properties with ROI > 8% AND Price Growth > 5%
- **High Yield Analysis**: Detects rental properties with yield > 6%
- **Market Opportunity Alerts**: Emerging market trend analysis
- **Undervalued Property Detection**: Below-market pricing identification
- **Confidence Scoring**: All insights include confidence levels (0-100%)

### 📊 **Comprehensive Analytics**
- **Property Portfolio Management**: Track and analyze all property investments
- **KPI Dashboard**: Average ROI, rental yield, occupancy rates, and more
- **Market Comparisons**: Compare individual properties against market averages
- **Performance Alerts**: Real-time notifications for important metrics
- **Custom Reports**: Generate detailed analytics reports

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ 
- MongoDB (optional - includes mock database for testing)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/FEFE-B/Realestate-Dashboard-analyic-app.git
   cd Realestate-Dashboard-analyic-app
   ```

2. **Install backend dependencies**
   ```bash
   cd backend
   npm install
   ```

3. **Configure environment**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Start the server**
   ```bash
   # For testing with mock database
   npm run mock

   # For production with MongoDB
   npm start
   ```

5. **Test the API**
   ```bash
   curl http://localhost:4000/health
   ```

## 🧪 Testing

### Run Multi-Tenant Integration Tests
```bash
cd backend
node scripts/testMultiTenant.js
```

**Test Results: ✅ 100% Pass Rate (23/23 tests)**
- Authentication Tests: ✅ 2/2
- Data Isolation Tests: ✅ 6/6  
- Cross-Tenant Security: ✅ 1/1
- Insights Generation: ✅ 2/2
- Hot Investment Scenario: ✅ 8/8
- User Permissions: ✅ 4/4

## 🎯 Demo Accounts

### Alpha Realty Group (Premium Plan)
```
Email: john.admin@alpharealty.com
Password: password123
Features: Full access to insights, reports, alerts
```

### Beta Investment Partners (Enterprise Plan)
```
Email: lisa.admin@betainvestments.com  
Password: password123
Features: Advanced multi-user capabilities
```

## 📋 API Documentation

### Authentication
```bash
# Login
POST /api/auth/login
{
  "email": "user@tenant.com",
  "password": "password123"
}

# Get current user
GET /api/auth/me
Authorization: Bearer <token>
```

### Properties
```bash
# Get tenant properties
GET /api/properties
Authorization: Bearer <token>

# Create property
POST /api/properties
Authorization: Bearer <token>
{
  "title": "Property Name",
  "type": "residential",
  "address": {...},
  "financial": {...}
}
```

### Insights
```bash
# Get insights
GET /api/insights
Authorization: Bearer <token>

# Generate new insights
GET /api/insights/generate
Authorization: Bearer <token>
```

### Tenant Management
```bash
# Get current tenant info
GET /api/tenants/current
Authorization: Bearer <token>

# Get tenant users
GET /api/tenants/users
Authorization: Bearer <token>
```

## 🔧 Technical Architecture

### Backend Stack
- **Framework**: Node.js + Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT with tenant context
- **Security**: Helmet, CORS, rate limiting, input validation
- **Testing**: Custom integration test suite

### Database Schema
- **Multi-tenant Design**: All collections include `tenantId` field
- **Optimized Indexes**: Compound indexes for tenant-specific queries
- **Data Models**: Tenant, User, Property, Alert, Report, Insight

### Security Features
- **Tenant Isolation**: Complete data separation between tenants
- **Role-Based Permissions**: Granular access control
- **JWT Authentication**: Secure token-based authentication
- **Rate Limiting**: Per-tenant request limiting
- **Input Validation**: Comprehensive data validation

## 🏗️ Project Structure

```
├── backend/
│   ├── models/           # Database models with multi-tenant support
│   ├── routes/           # API routes with tenant filtering
│   ├── middleware/       # Authentication and tenant middleware
│   ├── utils/           # Utilities including mock database
│   ├── scripts/         # Demo data and testing scripts
│   ├── index.js         # Main server (MongoDB version)
│   └── mockServer.js    # Test server (in-memory version)
├── .gitignore
└── README.md
```

## 🎨 Customization

### Adding New Tenant Features
1. Update the `Tenant` model in `models/Tenant.js`
2. Modify tenant routes in `routes/tenants.js`
3. Update frontend tenant context

### Creating New Insights
1. Add insight type to `models/Insight.js`
2. Implement detection logic in `routes/insights.js`
3. Add to the insight generation pipeline

### Extending User Roles
1. Update role enum in `models/User.js`
2. Define permissions in the User pre-save middleware
3. Update role-based middleware in `middleware/tenantAuth.js`

## 🚀 Deployment

### Environment Configuration
```bash
# Production environment variables
PORT=4000
NODE_ENV=production
MONGO_URI=mongodb://your-mongo-connection-string
JWT_SECRET=your-super-secure-jwt-secret
```

### Recommended Hosting
- **Backend**: Railway, Render, or Heroku
- **Database**: MongoDB Atlas
- **CDN**: Cloudflare for static assets

## 📈 Performance

### Database Optimization
- Compound indexes on `tenantId` + frequently queried fields
- Aggregation pipelines for analytics
- Connection pooling for scalability

### Caching Strategy
- JWT token caching
- Property metrics caching
- Market data caching

## 🛡️ Security Considerations

### Multi-Tenant Security
- ✅ Complete data isolation between tenants
- ✅ Tenant context validation on all routes
- ✅ No cross-tenant data access possible
- ✅ Secure authentication with JWT
- ✅ Role-based access control

### Production Security
- Enable HTTPS in production
- Use strong JWT secrets
- Implement proper error handling
- Add request rate limiting
- Enable security headers with Helmet

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Implement your changes
4. Add/update tests
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue in the GitHub repository
- Review the comprehensive test suite for examples
- Check the API documentation above

---

**Built with ❤️ for the real estate investment community**
