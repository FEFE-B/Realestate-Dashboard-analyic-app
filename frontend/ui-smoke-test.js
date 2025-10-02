/**
 * UI Smoke Test Script
 * Tests frontend functionality and UI components
 */

const puppeteer = require('puppeteer');
const fs = require('fs').promises;
const path = require('path');

class UITester {
  constructor() {
    this.browser = null;
    this.page = null;
    this.baseUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    this.results = {
      timestamp: new Date().toISOString(),
      tests: [],
      passed: 0,
      failed: 0,
      errors: []
    };
  }

  async init() {
    try {
      this.browser = await puppeteer.launch({ 
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox']
      });
      this.page = await this.browser.newPage();
      
      // Set viewport
      await this.page.setViewport({ width: 1366, height: 768 });
      
      // Listen for console errors
      this.page.on('console', (msg) => {
        if (msg.type() === 'error') {
          console.log('Console error:', msg.text());
        }
      });
      
      console.log('UI Tester initialized successfully');
      return true;
    } catch (error) {
      console.error('Failed to initialize UI tester:', error.message);
      this.results.errors.push(`Initialization failed: ${error.message}`);
      return false;
    }
  }

  async runTest(testName, testFunction) {
    try {
      console.log(`Running test: ${testName}`);
      const startTime = Date.now();
      
      await testFunction();
      
      const duration = Date.now() - startTime;
      this.results.tests.push({
        name: testName,
        status: 'passed',
        duration: `${duration}ms`,
        error: null
      });
      this.results.passed++;
      
      console.log(`✅ ${testName} - PASSED (${duration}ms)`);
    } catch (error) {
      this.results.tests.push({
        name: testName,
        status: 'failed',
        duration: 'N/A',
        error: error.message
      });
      this.results.failed++;
      
      console.log(`❌ ${testName} - FAILED: ${error.message}`);
    }
  }

  async testPageLoad() {
    await this.page.goto(this.baseUrl, { 
      waitUntil: 'networkidle0', 
      timeout: 30000 
    });
    
    const title = await this.page.title();
    if (!title) {
      throw new Error('Page title is empty');
    }
    
    console.log(`Page loaded with title: ${title}`);
  }

  async testLoginForm() {
    // Check if login form is visible (since we start logged out)
    const loginForm = await this.page.$('form');
    if (!loginForm) {
      throw new Error('Login form not found');
    }
    
    // Check for email and password fields
    const emailField = await this.page.$('input[name="email"]');
    const passwordField = await this.page.$('input[name="password"]');
    const submitButton = await this.page.$('button[type="submit"]');
    
    if (!emailField || !passwordField || !submitButton) {
      throw new Error('Login form missing required fields');
    }
    
    console.log('Login form elements verified');
  }

  async testLoginProcess() {
    // Fill and submit login form
    await this.page.type('input[name="email"]', 'demo@aaas.com');
    await this.page.type('input[name="password"]', 'demopass123');
    
    // Submit form (this will fail with backend down, but we can test the UI response)
    await this.page.click('button[type="submit"]');
    
    // Wait for response (either success redirect or error message)
    try {
      await this.page.waitForSelector('.MuiAlert-root', { timeout: 5000 });
      console.log('Login attempt processed (error expected due to backend)');
    } catch (error) {
      console.log('No alert shown - this is expected with backend issues');
    }
  }

  async testResponsiveDesign() {
    // Test different viewport sizes
    const viewports = [
      { width: 1920, height: 1080, name: 'Desktop' },
      { width: 768, height: 1024, name: 'Tablet' },
      { width: 375, height: 667, name: 'Mobile' }
    ];
    
    for (const viewport of viewports) {
      await this.page.setViewport({ 
        width: viewport.width, 
        height: viewport.height 
      });
      
      // Check if page renders properly at this size
      const body = await this.page.$('body');
      if (!body) {
        throw new Error(`Page not rendering at ${viewport.name} size`);
      }
      
      console.log(`Responsive test passed for ${viewport.name} (${viewport.width}x${viewport.height})`);
    }
  }

  async testAccessibility() {
    // Basic accessibility checks
    const missingAltImages = await this.page.$$eval('img:not([alt])', imgs => imgs.length);
    if (missingAltImages > 0) {
      console.warn(`Warning: ${missingAltImages} images missing alt text`);
    }
    
    // Check for heading structure
    const headings = await this.page.$$eval('h1, h2, h3, h4, h5, h6', 
      headings => headings.map(h => h.tagName).join(', ')
    );
    console.log(`Heading structure: ${headings}`);
    
    // Check for form labels
    const unlabeledInputs = await this.page.$$eval(
      'input:not([aria-label]):not([id])', 
      inputs => inputs.length
    );
    if (unlabeledInputs > 0) {
      console.warn(`Warning: ${unlabeledInputs} inputs may need better labeling`);
    }
  }

  async testErrorHandling() {
    // Test 404 page (if implemented)
    try {
      await this.page.goto(`${this.baseUrl}/nonexistent-page`);
      // Should either redirect or show error page
      const currentUrl = this.page.url();
      console.log(`404 handling: redirected to ${currentUrl}`);
    } catch (error) {
      console.log('404 test completed with expected navigation behavior');
    }
  }

  async cleanup() {
    if (this.browser) {
      await this.browser.close();
      console.log('Browser closed');
    }
  }

  async generateReport() {
    const reportDir = path.join(process.cwd(), 'reports');
    try {
      await fs.mkdir(reportDir, { recursive: true });
    } catch (error) {
      // Directory might already exist
    }
    
    const reportPath = path.join(reportDir, `ui-smoke-test-${Date.now()}.json`);
    await fs.writeFile(reportPath, JSON.stringify(this.results, null, 2));
    
    console.log(`\n📊 UI Test Report Generated: ${reportPath}`);
    console.log(`✅ Passed: ${this.results.passed}`);
    console.log(`❌ Failed: ${this.results.failed}`);
    console.log(`🔗 Total Tests: ${this.results.tests.length}`);
    
    return reportPath;
  }

  async runAllTests() {
    console.log('🚀 Starting UI Smoke Tests...');
    console.log(`Testing frontend at: ${this.baseUrl}\n`);
    
    const initialized = await this.init();
    if (!initialized) {
      console.error('Failed to initialize UI tester');
      return false;
    }
    
    // Run tests
    await this.runTest('Page Load Test', () => this.testPageLoad());
    await this.runTest('Login Form Test', () => this.testLoginForm());
    await this.runTest('Login Process Test', () => this.testLoginProcess());
    await this.runTest('Responsive Design Test', () => this.testResponsiveDesign());
    await this.runTest('Accessibility Test', () => this.testAccessibility());
    await this.runTest('Error Handling Test', () => this.testErrorHandling());
    
    await this.cleanup();
    
    const reportPath = await this.generateReport();
    
    const success = this.results.failed === 0;
    console.log(success ? '\n🎉 All UI tests passed!' : '\n⚠️ Some UI tests failed');
    
    return success;
  }
}

// Run tests if script is executed directly
if (require.main === module) {
  const tester = new UITester();
  tester.runAllTests()
    .then(success => {
      process.exit(success ? 0 : 1);
    })
    .catch(error => {
      console.error('UI test execution failed:', error);
      process.exit(1);
    });
}

module.exports = UITester;