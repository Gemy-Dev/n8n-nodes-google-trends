declare module 'google-trends-api' {
	interface TrendsOptions {
		keyword: string | string[];
		startTime?: Date;
		endTime?: Date;
		geo?: string;
		category?: number;
		property?: string;
		resolution?: string;
		timezone?: number;
	}

	export function interestOverTime(options: TrendsOptions): Promise<string>;
	export function relatedQueries(options: TrendsOptions): Promise<string>;
	export function relatedTopics(options: TrendsOptions): Promise<string>;
	export function dailyTrends(options: { geo?: string; category?: number }): Promise<string>;
	export function realTimeTrends(options: { geo?: string; category?: number }): Promise<string>;
}