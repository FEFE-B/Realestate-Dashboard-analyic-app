require('dotenv').config();
const mongoose = require('mongoose');
const { Tenant, User, Property, Alert, Insight } = require('../models');

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const createDemoTenants = async () => {
  try {
    console.log('🏢 Creating demo tenants...');

    // Create Demo Tenant 1: Alpha Realty
    const alphaRealty = await Tenant.create({
      name: 'Alpha Realty Group',
      organization: 'Alpha Realty',
      subdomain: 'alpha-realty',
      contact: {
        email: 'admin@alpharealty.com',
        phone: '+1-555-0101',
        address: {
          street: '123 Business Ave',
          city: 'New York',
          state: 'NY',
          zipCode: '10001',
          country: 'US'
        }
      },
      subscription: {
        plan: 'premium',
        status: 'active'
      },
      settings: {
        features: {
          insights: true,
          reports: true,
          alerts: true,
          multiUser: true
        },
        limits: {
          maxUsers: 50,
          maxProperties: 5000,
          maxReports: 500
        }
      },
      metadata: {
        industry: 'Real Estate',
        size: 'medium'
      }
    });

    // Create Demo Tenant 2: Beta Investments
    const betaInvestments = await Tenant.create({
      name: 'Beta Investment Partners',
      organization: 'Beta Investments', 
      subdomain: 'beta-investments',
      contact: {
        email: 'info@betainvestments.com',
        phone: '+1-555-0202',
        address: {
          street: '456 Finance St',
          city: 'Los Angeles',
          state: 'CA',
          zipCode: '90210',
          country: 'US'
        }
      },
      subscription: {
        plan: 'enterprise',
        status: 'active'
      },
      settings: {
        features: {
          insights: true,
          reports: true,
          alerts: true,
          multiUser: true
        },
        limits: {
          maxUsers: 100,
          maxProperties: 10000,
          maxReports: 1000
        }
      },
      metadata: {
        industry: 'Investment Management',
        size: 'large'
      }
    });

    console.log('✅ Demo tenants created successfully!');
    console.log(`Alpha Realty ID: ${alphaRealty._id}`);
    console.log(`Beta Investments ID: ${betaInvestments._id}`);

    // Create demo users for Alpha Realty
    const alphaUsers = await User.create([
      {
        tenantId: alphaRealty._id,
        email: 'john.admin@alpharealty.com',
        password: 'password123',
        firstName: 'John',
        lastName: 'Smith',
        role: 'admin'
      },
      {
        tenantId: alphaRealty._id,
        email: 'sarah.manager@alpharealty.com', 
        password: 'password123',
        firstName: 'Sarah',
        lastName: 'Johnson',
        role: 'manager'
      },
      {
        tenantId: alphaRealty._id,
        email: 'mike.analyst@alpharealty.com',
        password: 'password123',
        firstName: 'Mike',
        lastName: 'Davis',
        role: 'analyst'
      }
    ]);

    // Create demo users for Beta Investments
    const betaUsers = await User.create([
      {
        tenantId: betaInvestments._id,
        email: 'lisa.admin@betainvestments.com',
        password: 'password123',
        firstName: 'Lisa',
        lastName: 'Wilson',
        role: 'admin'
      },
      {
        tenantId: betaInvestments._id,
        email: 'david.manager@betainvestments.com',
        password: 'password123',
        firstName: 'David',
        lastName: 'Brown',
        role: 'manager'
      },
      {
        tenantId: betaInvestments._id,
        email: 'emma.analyst@betainvestments.com',
        password: 'password123',
        firstName: 'Emma',
        lastName: 'Taylor',
        role: 'analyst'
      }
    ]);

    console.log('✅ Demo users created successfully!');

    // Create demo properties for Alpha Realty
    const alphaProperties = await Property.create([
      {
        tenantId: alphaRealty._id,
        title: 'Luxury Manhattan Condo',
        description: 'Beautiful 2-bedroom condo with city views',
        type: 'residential',
        subtype: 'condo',
        status: 'available',
        address: {
          street: '789 Park Ave',
          city: 'New York',
          state: 'NY',
          zipCode: '10021'
        },
        financial: {
          listPrice: 850000,
          rentPrice: 4500,
          expenses: {
            taxes: 800,
            insurance: 200,
            maintenance: 300
          }
        },
        details: {
          bedrooms: 2,
          bathrooms: 2,
          squareFeet: 1200,
          yearBuilt: 2018
        },
        metrics: {
          roi: 9.2,
          rentalYield: 6.4,
          pricePerSquareFoot: 708
        }
      },
      {
        tenantId: alphaRealty._id,
        title: 'Brooklyn Townhouse',
        description: 'Charming 3-story townhouse in trendy neighborhood',
        type: 'residential',
        subtype: 'townhouse',
        status: 'rented',
        address: {
          street: '321 Oak Street',
          city: 'Brooklyn',
          state: 'NY',
          zipCode: '11201'
        },
        financial: {
          listPrice: 1200000,
          rentPrice: 5500,
          expenses: {
            taxes: 1200,
            insurance: 300,
            maintenance: 400
          }
        },
        details: {
          bedrooms: 4,
          bathrooms: 3,
          squareFeet: 2000,
          yearBuilt: 1920
        },
        metrics: {
          roi: 7.8,
          rentalYield: 5.5,
          pricePerSquareFoot: 600
        }
      }
    ]);

    // Create demo properties for Beta Investments
    const betaProperties = await Property.create([
      {
        tenantId: betaInvestments._id,
        title: 'Beverly Hills Office Building',
        description: 'Premium commercial office space',
        type: 'commercial',
        subtype: 'office',
        status: 'available',
        address: {
          street: '9876 Wilshire Blvd',
          city: 'Beverly Hills',
          state: 'CA',
          zipCode: '90210'
        },
        financial: {
          listPrice: 2500000,
          rentPrice: 15000,
          expenses: {
            taxes: 2500,
            insurance: 800,
            maintenance: 1200
          }
        },
        details: {
          squareFeet: 5000,
          yearBuilt: 2015,
          floors: 3
        },
        metrics: {
          roi: 8.5,
          rentalYield: 7.2,
          pricePerSquareFoot: 500
        }
      },
      {
        tenantId: betaInvestments._id,
        title: 'Santa Monica Apartment Complex',
        description: '12-unit apartment building near the beach',
        type: 'residential',
        subtype: 'apartment',
        status: 'rented',
        address: {
          street: '555 Ocean Ave',
          city: 'Santa Monica',
          state: 'CA',
          zipCode: '90401'
        },
        financial: {
          listPrice: 4800000,
          rentPrice: 24000,
          expenses: {
            taxes: 4000,
            insurance: 1500,
            maintenance: 2000
          }
        },
        details: {
          bedrooms: 24, // 12 units x 2 bedrooms avg
          bathrooms: 24,
          squareFeet: 8000,
          yearBuilt: 2010
        },
        metrics: {
          roi: 10.1,
          rentalYield: 6.0,
          pricePerSquareFoot: 600
        }
      }
    ]);

    console.log('✅ Demo properties created successfully!');

    // Create demo alerts
    await Alert.create([
      {
        tenantId: alphaRealty._id,
        userId: alphaUsers[0]._id,
        propertyId: alphaProperties[0]._id,
        type: 'roi_threshold',
        severity: 'high',
        title: 'High ROI Property Alert',
        message: 'Property ROI of 9.2% exceeds threshold of 8%',
        data: {
          currentValue: 9.2,
          threshold: 8.0
        }
      },
      {
        tenantId: betaInvestments._id,
        userId: betaUsers[0]._id,
        propertyId: betaProperties[1]._id,
        type: 'performance_milestone',
        severity: 'medium',
        title: 'Portfolio Performance Milestone',
        message: 'Property portfolio has reached 10% ROI milestone',
        data: {
          currentValue: 10.1,
          milestone: 10.0
        }
      }
    ]);

    console.log('✅ Demo alerts created successfully!');

    // Create demo insights
    await Insight.create([
      {
        tenantId: alphaRealty._id,
        propertyId: alphaProperties[0]._id,
        type: 'hot_investment',
        category: 'investment',
        title: 'Hot Investment Opportunity',
        description: 'This property shows exceptional potential with ROI of 9.2% and strong rental demand in Manhattan.',
        confidenceScore: 95,
        impact: 'high',
        metrics: {
          roi: 9.2,
          rentalYield: 6.4,
          marketValue: 850000
        },
        analysis: {
          marketConditions: 'Favorable',
          opportunities: ['Above-average ROI potential', 'Strong rental market'],
          recommendations: ['Consider immediate acquisition', 'Leverage current market conditions'],
          timeframe: '3-6 months'
        }
      },
      {
        tenantId: betaInvestments._id,
        propertyId: betaProperties[1]._id,
        type: 'high_yield',
        category: 'investment',
        title: 'High Rental Yield Property',
        description: 'Excellent rental return potential with multi-unit property generating strong cash flow.',
        confidenceScore: 88,
        impact: 'high',
        metrics: {
          rentalYield: 6.0,
          cashFlow: 16500,
          marketValue: 4800000
        },
        analysis: {
          opportunities: ['Strong cash flow generation', 'Diversified rental income'],
          recommendations: ['Maintain current management strategy', 'Consider expansion in same area'],
          timeframe: '6-12 months'
        }
      }
    ]);

    console.log('✅ Demo insights created successfully!');

    console.log('\n🎉 Demo data creation completed!');
    console.log('\n📋 Summary:');
    console.log(`✅ 2 Tenants created (Alpha Realty, Beta Investments)`);
    console.log(`✅ 6 Users created (3 per tenant)`);
    console.log(`✅ 4 Properties created (2 per tenant)`);
    console.log(`✅ 2 Alerts created (1 per tenant)`);
    console.log(`✅ 2 Insights created (1 per tenant)`);

    console.log('\n🔐 Login credentials:');
    console.log('Alpha Realty Admin: john.admin@alpharealty.com / password123');
    console.log('Beta Investments Admin: lisa.admin@betainvestments.com / password123');

    return {
      tenants: [alphaRealty, betaInvestments],
      users: [...alphaUsers, ...betaUsers],
      properties: [...alphaProperties, ...betaProperties]
    };

  } catch (error) {
    console.error('❌ Error creating demo data:', error);
    throw error;
  }
};

// Run if called directly
if (require.main === module) {
  createDemoTenants()
    .then(() => {
      console.log('✅ Demo data creation script completed successfully!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Demo data creation failed:', error);
      process.exit(1);
    });
}

module.exports = createDemoTenants;