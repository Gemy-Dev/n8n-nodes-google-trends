const { GoogleTrends } = require('./dist/nodes/GoogleTrends.node.js');

// Create a cleaner test with better console output
class GoogleTrendsTest {
    constructor() {
        this.node = new GoogleTrends();
        this.testResults = [];
    }

    // Mock n8n execution context
    createMockContext(params) {
        return {
            getInputData: () => [{ json: {} }],
            getNodeParameter: (name, index) => params[name],
            getNode: () => ({ name: 'Google Trends Test' }),
            continueOnFail: () => false
        };
    }

    // Format and display results nicely
    displayResults(operation, keywords, results) {
        console.log(`\n📊 ${operation} Results for: ${keywords}`);
        console.log('=' .repeat(60));
        
        if (results && results[0] && results[0][0]) {
            const data = results[0][0].json;
            
            if (data.data && data.data.default && data.data.default.timelineData) {
                const timeline = data.data.default.timelineData;
                console.log(`📈 Timeline Data (showing last 5 data points):`);
                
                // Show last 5 data points
                const lastFive = timeline.slice(-5);
                lastFive.forEach(point => {
                    console.log(`  🗓️  ${point.formattedTime}: ${point.formattedValue.join(', ')}`);
                });
                
                if (data.data.default.averages) {
                    console.log(`📊 Averages: ${data.data.default.averages.join(', ')}`);
                }
                
                console.log(`💡 Total data points: ${timeline.length}`);
            } else {
                console.log('📋 Raw data received (structure may vary by operation)');
                console.log(JSON.stringify(data, null, 2).substring(0, 500) + '...');
            }
        }
    }

    // Test different operations
    async testOperation(operation, params) {
        console.log(`\n🚀 Testing ${operation}...`);
        
        try {
            const mockContext = this.createMockContext(params);
            const results = await this.node.execute.call(mockContext);
            
            this.displayResults(operation, params.keyword, results);
            this.testResults.push({ operation, status: 'SUCCESS', keywords: params.keyword });
            
        } catch (error) {
            console.log(`❌ ${operation} failed:`, error.message);
            this.testResults.push({ operation, status: 'FAILED', error: error.message });
        }
    }

    async runAllTests() {
        console.log('🎯 Google Trends Node - Comprehensive Test Suite');
        console.log('=' .repeat(60));

        // Test 1: Interest Over Time - Single keyword
        await this.testOperation('Interest Over Time (Single)', {
            operation: 'interestOverTime',
            keyword: 'bitcoin',
            startTime: '2024-01-01',
            endTime: '2024-12-31',
            geo: 'US',
            category: 0
        });

        // Test 2: Interest Over Time - Multiple keywords
        await this.testOperation('Interest Over Time (Multiple)', {
            operation: 'interestOverTime',
            keyword: 'bitcoin, ethereum, dogecoin',
            startTime: '2024-06-01',
            endTime: '2024-12-31',
            geo: 'US',
            category: 0
        });

        // Test 3: Related Queries
        await this.testOperation('Related Queries', {
            operation: 'relatedQueries',
            keyword: 'artificial intelligence',
            startTime: '',
            endTime: '',
            geo: 'US',
            category: 0
        });

        // Test 4: Related Topics  
        await this.testOperation('Related Topics', {
            operation: 'relatedTopics',
            keyword: 'machine learning',
            startTime: '',
            endTime: '',
            geo: '',
            category: 0
        });

        // Test 5: Global trends (no geo restriction)
        await this.testOperation('Global Interest Over Time', {
            operation: 'interestOverTime',
            keyword: 'climate change',
            startTime: '2024-01-01',
            endTime: '2024-12-31',
            geo: '',
            category: 0
        });

        this.displayTestSummary();
    }

    displayTestSummary() {
        console.log('\n🏁 Test Summary');
        console.log('=' .repeat(60));
        
        const successful = this.testResults.filter(r => r.status === 'SUCCESS').length;
        const failed = this.testResults.filter(r => r.status === 'FAILED').length;
        
        console.log(`✅ Successful tests: ${successful}`);
        console.log(`❌ Failed tests: ${failed}`);
        
        if (failed > 0) {
            console.log('\n❌ Failed Tests:');
            this.testResults
                .filter(r => r.status === 'FAILED')
                .forEach(r => console.log(`  - ${r.operation}: ${r.error}`));
        }
        
        console.log(`\n🎉 Overall success rate: ${(successful / this.testResults.length * 100).toFixed(1)}%`);
    }
}

// Run the comprehensive test
const tester = new GoogleTrendsTest();
tester.runAllTests().catch(console.error);