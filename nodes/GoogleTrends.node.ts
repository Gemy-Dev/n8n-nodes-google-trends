import {
	IExecuteFunctions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
	NodeOperationError,
} from 'n8n-workflow';

const googleTrends = require('google-trends-api');

export class GoogleTrends implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Google Trends',
		name: 'googleTrends',
		icon: 'file:googleTrends.svg',
		group: ['transform'],
		version: 1,
		description: 'Fetch data from Google Trends API',
		defaults: {
			name: 'Google Trends',
		},
		inputs: ['main'],
		outputs: ['main'],
		credentials: [],
		properties: [
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Interest Over Time',
						value: 'interestOverTime',
						description: 'Get interest over time for keywords',
					},
					{
						name: 'Related Queries',
						value: 'relatedQueries',
						description: 'Get related queries for keywords',
					},
					{
						name: 'Related Topics',
						value: 'relatedTopics',
						description: 'Get related topics for keywords',
					},
				],
				default: 'interestOverTime',
			},
			{
				displayName: 'Keyword(s)',
				name: 'keyword',
				type: 'string',
				required: true,
				default: '',
				placeholder: 'bitcoin, ethereum, cryptocurrency',
				description: 'Keyword(s) to get trends for. Separate multiple keywords with commas.',
			},
			{
				displayName: 'Start Time',
				name: 'startTime',
				type: 'dateTime',
				default: '',
				description: 'Start date for the trends data. Leave empty for default (5 years ago).',
			},
			{
				displayName: 'End Time',
				name: 'endTime',
				type: 'dateTime',
				default: '',
				description: 'End date for the trends data. Leave empty for current time.',
			},
			{
				displayName: 'Geography',
				name: 'geo',
				type: 'string',
				default: '',
				placeholder: 'US',
				description: 'Geographic location (ISO 3166-1 alpha-2 country code). Leave empty for worldwide.',
			},
			{
				displayName: 'Category',
				name: 'category',
				type: 'number',
				default: 0,
				description: 'Category ID for trends. 0 = All categories.',
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];

		for (let i = 0; i < items.length; i++) {
			const operation = this.getNodeParameter('operation', i) as string;
			const keyword = this.getNodeParameter('keyword', i) as string;
			const startTime = this.getNodeParameter('startTime', i) as string;
			const endTime = this.getNodeParameter('endTime', i) as string;
			const geo = this.getNodeParameter('geo', i) as string;
			const category = this.getNodeParameter('category', i) as number;

			if (!keyword) {
				throw new NodeOperationError(this.getNode(), 'Keyword is required!', {
					itemIndex: i,
				});
			}

			// Parse keywords (support multiple keywords separated by commas)
			const keywords = keyword.split(',').map(k => k.trim()).filter(k => k.length > 0);

			// Prepare options
			const options: any = {
				keyword: keywords.length === 1 ? keywords[0] : keywords,
			};

			if (startTime) {
				options.startTime = new Date(startTime);
			}

			if (endTime) {
				options.endTime = new Date(endTime);
			}

			if (geo) {
				options.geo = geo;
			}

			if (category && category !== 0) {
				options.category = category;
			}

			try {
				let results: string;

				switch (operation) {
					case 'interestOverTime':
						results = await googleTrends.interestOverTime(options);
						break;

					case 'relatedQueries':
						results = await googleTrends.relatedQueries(options);
						break;

					case 'relatedTopics':
						results = await googleTrends.relatedTopics(options);
						break;

					default:
						throw new NodeOperationError(this.getNode(), `Unknown operation: ${operation}`, {
							itemIndex: i,
						});
				}

				const parsedResults = JSON.parse(results);
				returnData.push({
					json: {
						operation,
						keywords: keywords,
						options,
						data: parsedResults,
					},
					pairedItem: {
						item: i,
					},
				});
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({
						json: {
							error: error instanceof Error ? error.message : String(error),
							keywords,
							operation,
						},
						pairedItem: {
							item: i,
						},
					});
					continue;
				}

				throw new NodeOperationError(this.getNode(), 
					`Google Trends API error: ${error instanceof Error ? error.message : String(error)}`, {
						itemIndex: i,
					});
			}
		}

		return [returnData];
	}
}
