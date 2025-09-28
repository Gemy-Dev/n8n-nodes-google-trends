const path = require('path');

// Mock n8n workflow functions for testing
const mockExecuteFunctions = {
    getInputData: () => [{ json: {} }],
    getNodeParameter: (name, index) => {
        const params = {
            operation: 'interestOverTime',
            keyword: 'bitcoin',
            startTime: '',
            endTime: '',
            geo: 'US',
            category: 0
        };
        return params[name];
    },
    getNode: () => ({ name: 'Google Trends Test' }),
    continueOnFail: () => false
};

async function testGoogleTrendsNode() {
    console.log('🚀 Testing Google Trends Node...\n');
    
    try {
        // Import the node
        const { GoogleTrends } = require('./dist/nodes/GoogleTrends.node.js');
        
        // Create instance
        const node = new GoogleTrends();
        
        console.log('📊 Node Description:');
        console.log(`- Display Name: ${node.description.displayName}`);
        console.log(`- Name: ${node.description.name}`);
        console.log(`- Version: ${node.description.version}`);
        console.log(`- Operations: ${node.description.properties.find(p => p.name === 'operation')?.options?.map(o => o.name).join(', ')}\n`);
        
        console.log('🔍 Testing Interest Over Time for "bitcoin"...');
        
        // Execute the node
        const results = await node.execute.call(mockExecuteFunctions);
        
        console.log('✅ Execution completed successfully!\n');
        console.log('📈 Results:');
        console.log(JSON.stringify(results[0], null, 2));
        
        // Test with multiple keywords
        console.log('\n🔍 Testing with multiple keywords...');
        mockExecuteFunctions.getNodeParameter = (name, index) => {
            const params = {
                operation: 'interestOverTime',
                keyword: 'bitcoin, ethereum, dogecoin',
                startTime: '2024-01-01',
                endTime: '2024-12-31',
                geo: 'US',
                category: 0
            };
            return params[name];
        };
        
        const multiResults = await node.execute.call(mockExecuteFunctions);
        console.log('✅ Multi-keyword test completed!');
        console.log('📊 Multi-keyword Results:');
        console.log(JSON.stringify(multiResults[0], null, 2));
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
        console.error('Stack:', error.stack);
    }
}

// Run the test
testGoogleTrendsNode().then(() => {
    console.log('\n🎉 Test completed!');
}).catch(error => {
    console.error('\n💥 Test error:', error);
});