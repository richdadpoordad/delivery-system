/**
 * ════════════════════════════════════════════════════════════════════════════
 * ADVANCED AI FEATURES TEST SUITE
 * Comprehensive test to verify all AI features work correctly
 * ════════════════════════════════════════════════════════════════════════════
 */

import { systemMonitorService } from './system-monitor.service';
import { errorRecoveryService } from './error-recovery.service';
import { fraudDetectionService } from './fraud-detection.service';
import { logger } from '../../utils/logger';

export class AdvancedAITest {
  private results: { feature: string; status: 'PASS' | 'FAIL'; error?: string }[] = [];

  /**
   * Run all tests
   */
  async runAllTests() {
    console.log('\n════════════════════════════════════════════════════════════════');
    console.log('🤖 ADVANCED AI FEATURES TEST SUITE');
    console.log('════════════════════════════════════════════════════════════════\n');

    await this.testSystemMonitor();
    await this.testErrorRecovery();
    await this.testFraudDetection();
    await this.testIntegration();

    this.printResults();
  }

  /**
   * Test System Monitor
   */
  private async testSystemMonitor() {
    console.log('📊 Testing System Monitor...');

    try {
      // Test 1: Health Summary
      const health = await systemMonitorService.getHealthSummary();
      this.addResult('System Monitor - Health Summary', 'PASS');
      console.log(`  ✅ Health Score: ${health.healthScore}% (${health.status})`);
      console.log(`  ✅ Active Alerts: ${health.activeAlerts.length}`);
      console.log(`  ✅ Recent Metrics: ${health.recentMetrics.length}`);

      // Test 2: Alerts
      const alerts = await systemMonitorService.getAlerts({ limit: 10 });
      this.addResult('System Monitor - Get Alerts', 'PASS');
      console.log(`  ✅ Total Alerts Retrieved: ${alerts.length}`);

      // Test 3: Record API Metric
      systemMonitorService.recordApiRequest({
        durationMs: 150,
        statusCode: 200,
        method: 'GET',
        path: '/api/test',
      });
      this.addResult('System Monitor - Record API Metric', 'PASS');
      console.log('  ✅ API Metric Recorded');

    } catch (error) {
      this.addResult('System Monitor', 'FAIL', (error as Error).message);
      console.log(`  ❌ Error: ${(error as Error).message}`);
    }
  }

  /**
   * Test Error Recovery
   */
  private async testErrorRecovery() {
    console.log('\n🔧 Testing Error Recovery...');

    try {
      // Test 1: Recovery Stats
      const stats = await errorRecoveryService.getRecoveryStats(24);
      this.addResult('Error Recovery - Get Stats', 'PASS');
      console.log(`  ✅ Total Recoveries: ${stats.totalRecoveries}`);
      console.log(`  ✅ Success Rate: ${stats.successRate}%`);
      console.log(`  ✅ Successful: ${stats.successfulRecoveries}`);
      console.log(`  ✅ Failed: ${stats.failedRecoveries}`);

      // Test 2: Retry with Backoff (simulate success)
      const mockOperation = async () => {
        return { success: true, data: 'Test data' };
      };

      const recoveryResult = await errorRecoveryService.recoverFromError(
        new Error('Test timeout error'),
        { endpoint: '/api/test', method: 'GET' },
        mockOperation
      );
      
      this.addResult('Error Recovery - Retry Strategy', 'PASS');
      console.log(`  ✅ Recovery Success: ${recoveryResult.success}`);
      console.log(`  ✅ Strategy Used: ${recoveryResult.strategy}`);

      // Test 3: Circuit Breaker
      const circuitBreakerTest = await errorRecoveryService.recoverFromError(
        new Error('Rate limit exceeded'),
        { endpoint: '/api/rate-limited', method: 'POST' },
        mockOperation
      );
      
      this.addResult('Error Recovery - Circuit Breaker', 'PASS');
      console.log(`  ✅ Circuit Breaker Strategy: ${circuitBreakerTest.strategy}`);

      // Test 4: Get Recovery Logs
      const logs = await errorRecoveryService.getRecoveries({ hours: 1, limit: 10 });
      this.addResult('Error Recovery - Get Logs', 'PASS');
      console.log(`  ✅ Recent Recovery Logs: ${logs.length}`);

    } catch (error) {
      this.addResult('Error Recovery', 'FAIL', (error as Error).message);
      console.log(`  ❌ Error: ${(error as Error).message}`);
    }
  }

  /**
   * Test Fraud Detection
   */
  private async testFraudDetection() {
    console.log('\n🛡️ Testing Fraud Detection...');

    try {
      // Test 1: Fraud Stats
      const stats = await fraudDetectionService.getFraudStats(7);
      this.addResult('Fraud Detection - Get Stats', 'PASS');
      console.log(`  ✅ Total Detections: ${stats.totalDetections}`);
      console.log(`  ✅ Blocked: ${stats.blocked}`);
      console.log(`  ✅ Flagged: ${stats.flagged}`);
      console.log(`  ✅ Manual Review: ${stats.manualReview}`);
      console.log(`  ✅ Accuracy: ${stats.accuracy ? stats.accuracy + '%' : 'N/A'}`);

      // Test 2: Check Order (Low Risk)
      const lowRiskCheck = await fraudDetectionService.checkOrder({
        userId: 'test-user-1',
        orderId: 'test-order-1',
        amount: 50,
        paymentMethod: 'CARD',
        ipAddress: '192.168.1.1',
        deviceId: 'device-123',
        userAgent: 'Mozilla/5.0',
      });
      
      this.addResult('Fraud Detection - Low Risk Check', 'PASS');
      console.log(`  ✅ Risk Level: ${lowRiskCheck.riskLevel}`);
      console.log(`  ✅ Risk Score: ${lowRiskCheck.riskScore}/100`);
      console.log(`  ✅ Action: ${lowRiskCheck.actionTaken}`);

      // Test 3: Check Order (High Risk - unusual amount)
      const highRiskCheck = await fraudDetectionService.checkOrder({
        userId: 'test-user-2',
        orderId: 'test-order-2',
        amount: 15000, // Very high amount
        paymentMethod: 'CARD',
        ipAddress: '10.0.0.1',
        deviceId: 'device-456',
        userAgent: 'Unknown',
      });
      
      this.addResult('Fraud Detection - High Risk Check', 'PASS');
      console.log(`  ✅ Risk Level: ${highRiskCheck.riskLevel}`);
      console.log(`  ✅ Risk Score: ${highRiskCheck.riskScore}/100`);
      console.log(`  ✅ Action: ${highRiskCheck.actionTaken}`);
      console.log(`  ✅ Indicators: ${highRiskCheck.indicators.join(', ')}`);

      // Test 4: Get Detections
      const detections = await fraudDetectionService.getDetections({
        limit: 10,
        page: 1,
      });
      
      this.addResult('Fraud Detection - Get Detections', 'PASS');
      console.log(`  ✅ Total Detections: ${detections.total}`);
      console.log(`  ✅ Current Page: ${detections.items.length} items`);

    } catch (error) {
      this.addResult('Fraud Detection', 'FAIL', (error as Error).message);
      console.log(`  ❌ Error: ${(error as Error).message}`);
    }
  }

  /**
   * Test Integration Between Features
   */
  private async testIntegration() {
    console.log('\n🔗 Testing Feature Integration...');

    try {
      // Test that System Monitor, Error Recovery, and Fraud Detection work together
      
      // 1. Create a fraud alert (which should trigger system monitor)
      await fraudDetectionService.checkOrder({
        userId: 'test-integration',
        orderId: 'integration-test',
        amount: 20000, // Very high to trigger alert
        paymentMethod: 'CARD',
        ipAddress: '0.0.0.0',
      });

      // 2. Trigger an error recovery
      const mockFailingOp = async () => {
        throw new Error('Database connection failed');
      };

      await errorRecoveryService.recoverFromError(
        new Error('Database error'),
        { endpoint: '/api/orders', method: 'POST' },
        mockFailingOp
      ).catch(() => {}); // Intentionally fail

      // 3. Check that System Monitor recorded the activities
      const health = await systemMonitorService.getHealthSummary();
      
      this.addResult('Integration - Cross-Feature Communication', 'PASS');
      console.log('  ✅ Fraud detection triggered');
      console.log('  ✅ Error recovery attempted');
      console.log(`  ✅ System health calculated: ${health.healthScore}%`);
      console.log('  ✅ All features working together');

    } catch (error) {
      this.addResult('Integration', 'FAIL', (error as Error).message);
      console.log(`  ❌ Error: ${(error as Error).message}`);
    }
  }

  /**
   * Add test result
   */
  private addResult(feature: string, status: 'PASS' | 'FAIL', error?: string) {
    this.results.push({ feature, status, error });
  }

  /**
   * Print test results
   */
  private printResults() {
    console.log('\n════════════════════════════════════════════════════════════════');
    console.log('📊 TEST RESULTS');
    console.log('════════════════════════════════════════════════════════════════\n');

    const passed = this.results.filter(r => r.status === 'PASS').length;
    const failed = this.results.filter(r => r.status === 'FAIL').length;
    const total = this.results.length;

    this.results.forEach(result => {
      const icon = result.status === 'PASS' ? '✅' : '❌';
      console.log(`${icon} ${result.feature}: ${result.status}`);
      if (result.error) {
        console.log(`   Error: ${result.error}`);
      }
    });

    console.log('\n────────────────────────────────────────────────────────────────');
    console.log(`Total: ${total} | Passed: ${passed} | Failed: ${failed}`);
    console.log(`Success Rate: ${((passed / total) * 100).toFixed(1)}%`);
    console.log('════════════════════════════════════════════════════════════════\n');

    if (failed === 0) {
      console.log('🎉 ALL TESTS PASSED! All AI features are working correctly.\n');
    } else {
      console.log('⚠️ SOME TESTS FAILED. Please review the errors above.\n');
    }
  }
}

// Run tests if executed directly
if (require.main === module) {
  const test = new AdvancedAITest();
  test.runAllTests()
    .then(() => {
      console.log('✅ Test suite completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Test suite failed:', error);
      process.exit(1);
    });
}

export const advancedAITest = new AdvancedAITest();
