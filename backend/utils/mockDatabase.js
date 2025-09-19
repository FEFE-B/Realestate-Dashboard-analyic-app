// Simple in-memory database for testing multi-tenant functionality
const mockDB = {
  tenants: new Map(),
  users: new Map(),
  properties: new Map(),
  alerts: new Map(),
  insights: new Map(),
  reports: new Map()
};

// Helper function to generate mock ObjectIds
const generateId = () => {
  return Math.random().toString(36).substr(2, 24);
};

// Mock tenant data
const mockTenants = [
  {
    _id: 'tenant_alpha_001',
    name: 'Alpha Realty Group',
    organization: 'Alpha Realty',
    subdomain: 'alpha-realty',
    contact: {
      email: 'admin@alpharealty.com',
      phone: '+1-555-0101'
    },
    subscription: {
      plan: 'premium',
      status: 'active'
    },
    settings: {
      features: {
        insights: true,
        reports: true,
        alerts: true
      },
      limits: {
        maxUsers: 50,
        maxProperties: 5000
      }
    },
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: 'tenant_beta_002',
    name: 'Beta Investment Partners',
    organization: 'Beta Investments',
    subdomain: 'beta-investments',
    contact: {
      email: 'info@betainvestments.com',
      phone: '+1-555-0202'
    },
    subscription: {
      plan: 'enterprise',
      status: 'active'
    },
    settings: {
      features: {
        insights: true,
        reports: true,
        alerts: true
      },
      limits: {
        maxUsers: 100,
        maxProperties: 10000
      }
    },
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

let mockUsers = [
  {
    _id: 'user_alpha_001',
    tenantId: 'tenant_alpha_001',
    email: 'john.admin@alpharealty.com',
    password: '$2a$12$8QJZ9QGFjRpJc1J2J3J4J.6J5J6J7J8J9J0J1J2J3J4J5J6J7J8J9J', // password123
    firstName: 'John',
    lastName: 'Smith',
    role: 'admin',
    permissions: ['properties:read', 'properties:write', 'insights:read', 'insights:write', 'alerts:read', 'alerts:write'],
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: 'user_beta_001',
    tenantId: 'tenant_beta_002',
    email: 'lisa.admin@betainvestments.com',
    password: '$2a$12$8QJZ9QGFjRpJc1J2J3J4J.6J5J6J7J8J9J0J1J2J3J4J5J6J7J8J9J', // password123
    firstName: 'Lisa',
    lastName: 'Wilson',
    role: 'admin',
    permissions: ['properties:read', 'properties:write', 'insights:read', 'insights:write', 'alerts:read', 'alerts:write'],
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

// Mock properties data
const mockProperties = [
  {
    _id: 'prop_alpha_001',
    tenantId: 'tenant_alpha_001',
    title: 'Luxury Manhattan Condo',
    description: 'Beautiful 2-bedroom condo with city views',
    type: 'residential',
    status: 'available',
    address: {
      street: '789 Park Ave',
      city: 'New York',
      state: 'NY',
      zipCode: '10021'
    },
    financial: {
      listPrice: 850000,
      rentPrice: 4500
    },
    metrics: {
      roi: 9.2,
      rentalYield: 6.4,
      priceGrowth: 6.5
    },
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: 'prop_beta_001',
    tenantId: 'tenant_beta_002',
    title: 'Beverly Hills Office Building',
    description: 'Premium commercial office space',
    type: 'commercial',
    status: 'available',
    address: {
      street: '9876 Wilshire Blvd',
      city: 'Beverly Hills',
      state: 'CA',
      zipCode: '90210'
    },
    financial: {
      listPrice: 2500000,
      rentPrice: 15000
    },
    metrics: {
      roi: 9.8,
      rentalYield: 7.2,
      priceGrowth: 7.3
    },
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

// Initialize mock data
const initializeMockData = () => {
  // Clear existing data
  mockDB.tenants.clear();
  mockDB.users.clear();
  mockDB.properties.clear();
  mockDB.alerts.clear();
  mockDB.insights.clear();

  // Load tenants
  mockTenants.forEach(tenant => {
    mockDB.tenants.set(tenant._id, tenant);
  });

  // Load users
  mockUsers.forEach(user => {
    mockDB.users.set(user._id, user);
  });

  // Load properties
  mockProperties.forEach(property => {
    mockDB.properties.set(property._id, property);
  });

  // Generate mock insights
  const mockInsights = [
    {
      _id: 'insight_alpha_001',
      tenantId: 'tenant_alpha_001',
      propertyId: 'prop_alpha_001',
      type: 'hot_investment',
      category: 'investment',
      title: 'Hot Investment Opportunity',
      description: 'This property shows exceptional potential with ROI of 9.2% and price growth of 6.5%. Market conditions are favorable for investment.',
      confidenceScore: 95,
      impact: 'high',
      metrics: {
        roi: 9.2,
        priceGrowth: 6.5,
        marketValue: 850000
      },
      status: 'active',
      validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      _id: 'insight_beta_001',
      tenantId: 'tenant_beta_002',
      propertyId: 'prop_beta_001',
      type: 'high_yield',
      category: 'investment',
      title: 'High Rental Yield Property',
      description: 'Excellent rental return potential with yield of 7.2%. Strong commercial rental market.',
      confidenceScore: 88,
      impact: 'high',
      metrics: {
        rentalYield: 7.2,
        marketValue: 2500000
      },
      status: 'active',
      validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ];

  mockInsights.forEach(insight => {
    mockDB.insights.set(insight._id, insight);
  });

  // Generate mock alerts
  const mockAlerts = [
    {
      _id: 'alert_alpha_001',
      tenantId: 'tenant_alpha_001',
      userId: 'user_alpha_001',
      propertyId: 'prop_alpha_001',
      type: 'roi_threshold',
      severity: 'high',
      title: 'High ROI Property Alert',
      message: 'Property ROI of 9.2% exceeds threshold of 8%',
      status: 'active',
      isRead: false,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      _id: 'alert_beta_001',
      tenantId: 'tenant_beta_002',
      userId: 'user_beta_001',
      propertyId: 'prop_beta_001',
      type: 'market_opportunity',
      severity: 'medium',
      title: 'Market Opportunity Alert',
      message: 'Commercial real estate showing strong performance in Beverly Hills area',
      status: 'active',
      isRead: false,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ];

  mockAlerts.forEach(alert => {
    mockDB.alerts.set(alert._id, alert);
  });

  console.log('📊 Mock database initialized with demo data');
  console.log(`   - ${mockDB.tenants.size} tenants`);
  console.log(`   - ${mockDB.users.size} users`);
  console.log(`   - ${mockDB.properties.size} properties`);
  console.log(`   - ${mockDB.insights.size} insights`);
  console.log(`   - ${mockDB.alerts.size} alerts`);
};

// Mock database methods
const MockDatabase = {
  // Tenant methods
  findTenant: (id) => mockDB.tenants.get(id),
  findTenantByOrganization: (org) => {
    for (const tenant of mockDB.tenants.values()) {
      if (tenant.organization.toLowerCase() === org.toLowerCase()) {
        return tenant;
      }
    }
    return null;
  },
  createTenant: (tenantData) => {
    const id = generateId();
    const tenant = { _id: id, ...tenantData, createdAt: new Date(), updatedAt: new Date() };
    mockDB.tenants.set(id, tenant);
    return tenant;
  },

  // User methods
  findUser: (id) => mockDB.users.get(id),
  findUserByEmail: (email) => {
    for (const user of mockDB.users.values()) {
      if (user.email === email) {
        return user;
      }
    }
    return null;
  },
  findUserByEmailAndTenant: (email, tenantId) => {
    for (const user of mockDB.users.values()) {
      if (user.email === email && user.tenantId === tenantId) {
        return user;
      }
    }
    return null;
  },
  createUser: (userData) => {
    const id = generateId();
    const user = { _id: id, ...userData, createdAt: new Date(), updatedAt: new Date() };
    mockDB.users.set(id, user);
    return user;
  },

  // Property methods
  findPropertiesByTenant: (tenantId) => {
    return Array.from(mockDB.properties.values()).filter(p => p.tenantId === tenantId && p.isActive);
  },
  findProperty: (id) => mockDB.properties.get(id),
  createProperty: (propertyData) => {
    const id = generateId();
    const property = { _id: id, ...propertyData, createdAt: new Date(), updatedAt: new Date() };
    mockDB.properties.set(id, property);
    return property;
  },

  // Insight methods
  findInsightsByTenant: (tenantId) => {
    return Array.from(mockDB.insights.values()).filter(i => i.tenantId === tenantId && i.isActive);
  },
  findInsight: (id) => mockDB.insights.get(id),
  createInsight: (insightData) => {
    const id = generateId();
    const insight = { _id: id, ...insightData, createdAt: new Date(), updatedAt: new Date() };
    mockDB.insights.set(id, insight);
    return insight;
  },

  // Alert methods
  findAlertsByTenant: (tenantId) => {
    return Array.from(mockDB.alerts.values()).filter(a => a.tenantId === tenantId && a.isActive);
  },
  findAlert: (id) => mockDB.alerts.get(id),
  createAlert: (alertData) => {
    const id = generateId();
    const alert = { _id: id, ...alertData, createdAt: new Date(), updatedAt: new Date() };
    mockDB.alerts.set(id, alert);
    return alert;
  },

  // Utility methods
  initialize: initializeMockData,
  clear: () => {
    mockDB.tenants.clear();
    mockDB.users.clear();
    mockDB.properties.clear();
    mockDB.alerts.clear();
    mockDB.insights.clear();
    mockDB.reports.clear();
  },
  getStats: () => ({
    tenants: mockDB.tenants.size,
    users: mockDB.users.size,
    properties: mockDB.properties.size,
    insights: mockDB.insights.size,
    alerts: mockDB.alerts.size,
    reports: mockDB.reports.size
  })
};

module.exports = { MockDatabase, mockDB };