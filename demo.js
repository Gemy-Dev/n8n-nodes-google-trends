#!/usr/bin/env node

const { GoogleTrends } = require('./dist/nodes/GoogleTrends.node.js');
const readline = require('readline');

class InteractiveDemo {
    constructor() {
        this.node = new GoogleTrends();
        this.rl = readline.createInterface({
            input: process.stdin,
            output: process.stdout
        });
    }

    async askQuestion(question) {
        return new Promise((resolve) => {
            this.rl.question(question, (answer) => resolve(answer.trim()));
        });
    }

    createMockContext(params) {
        return {
            getInputData: () => [{ json: {} }],
            getNodeParameter: (name, index) => params[name],
            getNode: () => ({ name: 'Google Trends Interactive Demo' }),
            continueOnFail: () => false
        };
    }

    displayResults(operation, data) {
        console.log(`\n🎯 Results for ${operation}:`);
        console.log('─'.repeat(50));

        if (operation === 'interestOverTime' && data.data && data.data.default && data.data.default.timelineData) {
            const timeline = data.data.default.timelineData;
            console.log(`📊 Search Interest Timeline (last 10 points):`);
            
            timeline.slice(-10).forEach((point, index) => {
                if (Array.isArray(point.formattedValue)) {
                    console.log(`${index + 1}. ${point.formattedTime}: ${point.formattedValue.join(', ')}`);
                } else {
                    console.log(`${index + 1}. ${point.formattedTime}: ${point.formattedValue}`);
                }
            });

            if (data.data.default.averages) {
                console.log(`\n📈 Average Interest: ${data.data.default.averages.join(', ')}`);
            }
        } else if (operation === 'relatedQueries' && data.data && data.data.default) {
            console.log(`🔗 Related Queries:`);
            const rankedLists = data.data.default.rankedList || [];
            
            rankedLists.forEach((list, listIndex) => {
                if (list.rankedKeyword && list.rankedKeyword.length > 0) {
                    console.log(`\n  Category ${listIndex + 1}:`);
                    list.rankedKeyword.slice(0, 5).forEach((item, index) => {
                        console.log(`    ${index + 1}. ${item.query} (${item.value})`);
                    });
                }
            });
        } else if (operation === 'relatedTopics' && data.data && data.data.default) {
            console.log(`📝 Related Topics:`);
            const rankedLists = data.data.default.rankedList || [];
            
            rankedLists.forEach((list, listIndex) => {
                if (list.rankedKeyword && list.rankedKeyword.length > 0) {
                    console.log(`\n  Category ${listIndex + 1}:`);
                    list.rankedKeyword.slice(0, 5).forEach((item, index) => {
                        console.log(`    ${index + 1}. ${item.topic.title} (${item.value})`);
                    });
                }
            });
        } else {
            console.log('📋 Raw data structure:');
            console.log(JSON.stringify(data, null, 2).substring(0, 800) + '...');
        }
    }

    async runDemo() {
        console.log('🚀 Google Trends Interactive Demo');
        console.log('═'.repeat(50));
        console.log('Test your Google Trends node with custom parameters!\n');

        try {
            // Get operation
            console.log('Available operations:');
            console.log('1. Interest Over Time');
            console.log('2. Related Queries');
            console.log('3. Related Topics');
            
            const opChoice = await this.askQuestion('\nChoose operation (1-3): ');
            const operations = ['interestOverTime', 'relatedQueries', 'relatedTopics'];
            const operation = operations[parseInt(opChoice) - 1] || 'interestOverTime';

            // Get parameters
            const keyword = await this.askQuestion('Enter keyword(s) (comma-separated): ');
            const geo = await this.askQuestion('Enter geography (e.g., US, GB, or leave empty for worldwide): ');
            const startTime = await this.askQuestion('Enter start date (YYYY-MM-DD or leave empty): ');
            const endTime = await this.askQuestion('Enter end date (YYYY-MM-DD or leave empty): ');

            console.log('\n⏳ Fetching data from Google Trends...');

            const params = {
                operation,
                keyword: keyword || 'bitcoin',
                geo: geo || '',
                startTime: startTime || '',
                endTime: endTime || '',
                category: 0
            };

            const mockContext = this.createMockContext(params);
            const results = await this.node.execute.call(mockContext);

            if (results && results[0] && results[0][0]) {
                this.displayResults(operation, results[0][0].json);
            } else {
                console.log('❌ No data returned');
            }

        } catch (error) {
            console.log('❌ Error:', error.message);
        }

        const again = await this.askQuestion('\n🔄 Run another test? (y/N): ');
        if (again.toLowerCase() === 'y' || again.toLowerCase() === 'yes') {
            console.log('\n' + '═'.repeat(50));
            await this.runDemo();
        } else {
            console.log('\n👋 Thanks for testing the Google Trends node!');
            this.rl.close();
        }
    }
}

// Start the interactive demo
const demo = new InteractiveDemo();
demo.runDemo().catch(console.error);