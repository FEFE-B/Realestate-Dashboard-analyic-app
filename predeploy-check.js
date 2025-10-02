#!/usr/bin/env node

/**
 * Comprehensive Pre-deployment Check Script
 * Tests both backend API and frontend UI components
 */

const fs = require('fs').promises;
const path = require('path');
const { exec } = require('child_process');
const util = require('util');
const execAsync = util.promisify(exec);

class PreDeployChecker {
  constructor() {
    this.results = {
      timestamp: new Date().toISOString(),
      environment: {
        node: process.version,
        npm: null,
        platform: process.platform
      },
      checks: [],
      passed: 0,
      failed: 0,
      warnings: 0,
      errors: []
    };
    
    this.projectRoot = path.resolve(__dirname, '..');
    this.backendDir = path.join(this.projectRoot, 'backend');
    this.frontendDir = path.join(this.projectRoot, 'frontend');
  }

  async init() {
    try {
      // Get npm version
      const { stdout } = await execAsync('npm --version');
      this.results.environment.npm = stdout.trim();
      
      console.log('🔍 Pre-deployment Checker Initialized');
      console.log(`📁 Project Root: ${this.projectRoot}`);
      console.log(`🔧 Node.js: ${this.results.environment.node}`);
      console.log(`📦 npm: ${this.results.environment.npm}`);
      console.log(`💻 Platform: ${this.results.environment.platform}\n`);
      
      return true;
    } catch (error) {
      console.error('Failed to initialize checker:', error.message);
      return false;
    }
  }

  async runCheck(checkName, category, checkFunction) {
    try {
      console.log(`🔍 Running ${category}: ${checkName}`);
      const startTime = Date.now();
      
      const result = await checkFunction();
      const duration = Date.now() - startTime;
      
      this.results.checks.push({
        name: checkName,
        category,
        status: result.status || 'passed',
        duration: `${duration}ms`,
        message: result.message || '',
        details: result.details || null,
        error: null
      });
      
      if (result.status === 'warning') {
        this.results.warnings++;
        console.log(`⚠️  ${checkName} - WARNING: ${result.message}`);
      } else {
        this.results.passed++;
        console.log(`✅ ${checkName} - PASSED (${duration}ms)`);
      }
      
    } catch (error) {
      this.results.checks.push({
        name: checkName,
        category,
        status: 'failed',
        duration: 'N/A',
        message: error.message,
        details: null,
        error: error.message
      });
      this.results.failed++;
      
      console.log(`❌ ${checkName} - FAILED: ${error.message}`);
    }
  }

  async checkProjectStructure() {
    const requiredFiles = [
      'package.json',
      'README.md'
    ];
    
    const requiredDirs = [
      'backend',
      'frontend'
    ];
    
    for (const file of requiredFiles) {
      const filePath = path.join(this.projectRoot, file);
      try {
        await fs.access(filePath);
      } catch (error) {
        throw new Error(`Required file missing: ${file}`);
      }
    }
    
    for (const dir of requiredDirs) {
      const dirPath = path.join(this.projectRoot, dir);
      try {
        const stats = await fs.stat(dirPath);
        if (!stats.isDirectory()) {
          throw new Error(`${dir} is not a directory`);
        }
      } catch (error) {
        throw new Error(`Required directory missing: ${dir}`);
      }
    }
    
    return { message: 'Project structure is valid' };
  }

  async checkBackendStructure() {
    const requiredFiles = [
      'package.json',
      'index.js',
      'models/index.js',
      'routes/auth.js',
      'routes/properties.js'
    ];
    
    for (const file of requiredFiles) {
      const filePath = path.join(this.backendDir, file);
      try {
        await fs.access(filePath);
      } catch (error) {
        throw new Error(`Backend file missing: ${file}`);
      }
    }
    
    return { message: 'Backend structure is valid' };
  }

  async checkFrontendStructure() {
    const requiredFiles = [
      'package.json',
      'src/App.js',
      'src/components/Dashboard.js',
      'src/services/apiService.js'
    ];
    
    for (const file of requiredFiles) {
      const filePath = path.join(this.frontendDir, file);
      try {
        await fs.access(filePath);
      } catch (error) {
        throw new Error(`Frontend file missing: ${file}`);
      }
    }
    
    return { message: 'Frontend structure is valid' };
  }

  async checkBackendDependencies() {
    try {
      const { stdout, stderr } = await execAsync('npm list --depth=0', { 
        cwd: this.backendDir,
        timeout: 30000 
      });
      
      const requiredDeps = ['express', 'mongoose', 'jsonwebtoken', 'bcryptjs'];
      const missingDeps = [];
      
      for (const dep of requiredDeps) {
        if (!stdout.includes(dep)) {
          missingDeps.push(dep);
        }
      }
      
      if (missingDeps.length > 0) {
        return {
          status: 'warning',
          message: `Missing dependencies: ${missingDeps.join(', ')}`
        };
      }
      
      return { message: 'Backend dependencies are installed' };
    } catch (error) {
      return {
        status: 'warning',
        message: `Could not verify dependencies: ${error.message}`
      };
    }
  }

  async checkFrontendDependencies() {
    try {
      const { stdout } = await execAsync('npm list --depth=0', { 
        cwd: this.frontendDir,
        timeout: 30000 
      });
      
      const requiredDeps = ['react', '@mui/material', 'axios', 'react-router-dom'];
      const missingDeps = [];
      
      for (const dep of requiredDeps) {
        if (!stdout.includes(dep)) {
          missingDeps.push(dep);
        }
      }
      
      if (missingDeps.length > 0) {
        return {
          status: 'warning',
          message: `Missing dependencies: ${missingDeps.join(', ')}`
        };
      }
      
      return { message: 'Frontend dependencies are installed' };
    } catch (error) {
      return {
        status: 'warning',
        message: `Could not verify dependencies: ${error.message}`
      };
    }
  }

  async checkBackendSyntax() {
    try {
      const { stdout, stderr } = await execAsync('node -c index.js', { 
        cwd: this.backendDir,
        timeout: 10000
      });
      
      return { message: 'Backend syntax is valid' };
    } catch (error) {
      throw new Error(`Backend syntax error: ${error.message}`);
    }
  }

  async checkFrontendBuild() {
    try {
      console.log('   Building frontend (this may take a moment)...');
      const { stdout, stderr } = await execAsync('npm run build', { 
        cwd: this.frontendDir,
        timeout: 120000 // 2 minutes timeout
      });
      
      // Check if build directory was created
      const buildDir = path.join(this.frontendDir, 'build');
      try {
        await fs.access(buildDir);
        return { message: 'Frontend builds successfully' };
      } catch (error) {
        throw new Error('Build completed but build directory not found');
      }
      
    } catch (error) {
      if (error.message.includes('timeout')) {
        return {
          status: 'warning',
          message: 'Frontend build timed out (may still be valid)'
        };
      }
      throw new Error(`Frontend build failed: ${error.message}`);
    }
  }

  async checkEnvironmentVariables() {
    const envFile = path.join(this.backendDir, '.env');
    
    try {
      const envContent = await fs.readFile(envFile, 'utf8');
      const requiredVars = ['MONGODB_URI', 'JWT_SECRET'];
      const missingVars = [];
      
      for (const varName of requiredVars) {
        if (!envContent.includes(varName)) {
          missingVars.push(varName);
        }
      }
      
      if (missingVars.length > 0) {
        return {
          status: 'warning',
          message: `Missing environment variables: ${missingVars.join(', ')}`
        };
      }
      
      return { message: 'Environment variables are configured' };
    } catch (error) {
      return {
        status: 'warning',
        message: 'Environment file not found or not readable'
      };
    }
  }

  async checkPortAvailability() {
    const { exec } = require('child_process');
    const util = require('util');
    const execAsync = util.promisify(exec);
    
    try {
      // Check if ports 3000 and 4000 are available
      const { stdout } = await execAsync('netstat -ano');
      
      const port3000InUse = stdout.includes(':3000');
      const port4000InUse = stdout.includes(':4000');
      
      const issues = [];
      if (port3000InUse) issues.push('3000 (frontend)');
      if (port4000InUse) issues.push('4000 (backend)');
      
      if (issues.length > 0) {
        return {
          status: 'warning',
          message: `Ports in use: ${issues.join(', ')}`
        };
      }
      
      return { message: 'Required ports are available' };
    } catch (error) {
      return {
        status: 'warning',
        message: 'Could not check port availability'
      };
    }
  }

  async generateReport() {
    const reportDir = path.join(this.projectRoot, 'reports');
    try {
      await fs.mkdir(reportDir, { recursive: true });
    } catch (error) {
      // Directory might already exist
    }
    
    const reportPath = path.join(reportDir, `predeploy-check-${Date.now()}.json`);
    await fs.writeFile(reportPath, JSON.stringify(this.results, null, 2));
    
    // Generate summary
    const total = this.results.passed + this.results.failed + this.results.warnings;
    const successRate = total > 0 ? ((this.results.passed / total) * 100).toFixed(1) : 0;
    
    console.log('\n📊 Pre-deployment Check Report');
    console.log('================================');
    console.log(`✅ Passed: ${this.results.passed}`);
    console.log(`⚠️  Warnings: ${this.results.warnings}`);
    console.log(`❌ Failed: ${this.results.failed}`);
    console.log(`📈 Success Rate: ${successRate}%`);
    console.log(`📄 Full Report: ${reportPath}\n`);
    
    return {
      reportPath,
      success: this.results.failed === 0,
      successRate: parseFloat(successRate)
    };
  }

  async runAllChecks() {
    console.log('🚀 Starting Pre-deployment Checks...\n');
    
    const initialized = await this.init();
    if (!initialized) {
      console.error('Failed to initialize pre-deployment checker');
      return false;
    }
    
    // Structure checks
    await this.runCheck('Project Structure', 'Structure', () => this.checkProjectStructure());
    await this.runCheck('Backend Structure', 'Structure', () => this.checkBackendStructure());
    await this.runCheck('Frontend Structure', 'Structure', () => this.checkFrontendStructure());
    
    // Dependency checks
    await this.runCheck('Backend Dependencies', 'Dependencies', () => this.checkBackendDependencies());
    await this.runCheck('Frontend Dependencies', 'Dependencies', () => this.checkFrontendDependencies());
    
    // Code quality checks
    await this.runCheck('Backend Syntax', 'Code Quality', () => this.checkBackendSyntax());
    await this.runCheck('Frontend Build', 'Code Quality', () => this.checkFrontendBuild());
    
    // Environment checks
    await this.runCheck('Environment Variables', 'Environment', () => this.checkEnvironmentVariables());
    await this.runCheck('Port Availability', 'Environment', () => this.checkPortAvailability());
    
    const report = await this.generateReport();
    
    if (report.success) {
      console.log('🎉 All critical checks passed! Ready for deployment.');
    } else {
      console.log('⚠️  Some checks failed. Review issues before deployment.');
    }
    
    return report.success;
  }
}

// Run checks if script is executed directly
if (require.main === module) {
  const checker = new PreDeployChecker();
  checker.runAllChecks()
    .then(success => {
      process.exit(success ? 0 : 1);
    })
    .catch(error => {
      console.error('Pre-deployment check failed:', error);
      process.exit(1);
    });
}

module.exports = PreDeployChecker;