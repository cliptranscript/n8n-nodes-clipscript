import type {
	IExecuteFunctions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
} from 'n8n-workflow';
import { NodeConnectionTypes } from 'n8n-workflow';
import { executeOperations, type Operation, type ResourceRoute } from './transport';
import operations from './operations.json';
import routes from './routes.json';

export class Clipscript implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Clipscript',
		name: 'clipscript',
		icon: {
			light: 'file:clipscript.svg',
			dark: 'file:clipscript.svg',
		},
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["resource"] + ": " + $parameter["operation"]}}',
		description:
			'Video transcripts: transcribe YouTube, TikTok, Instagram, Facebook and X videos to text with Clipscript',
		defaults: {
			name: 'Clipscript',
		},
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		usableAsTool: true,
		credentials: [
			{
				name: 'clipscriptOAuth2Api',
				required: true,
			},
		],
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Account',
						value: 'account',
					},
					{
						name: 'Channel',
						value: 'channel',
					},
					{
						name: 'Transcript',
						value: 'transcript',
					},
				],
				default: 'transcript',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Get Usage',
						value: 'get_usage',
						description: 'Read your plan, how many transcripts you have used and how many are left',
						action: 'Get usage in clipscript',
					},
				],
				default: 'get_usage',
				displayOptions: {
					show: {
						resource: ['account'],
					},
				},
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Get Videos',
						value: 'list_channel_videos',
						description:
							'List the latest videos of a YouTube channel, TikTok profile or Instagram profile. Uses no transcripts.',
						action: 'Get channel videos in clipscript',
					},
				],
				default: 'list_channel_videos',
				displayOptions: {
					show: {
						resource: ['channel'],
					},
				},
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Export',
						value: 'export_transcript',
						description: 'Return a saved transcript as a TXT, SRT, VTT or JSON file',
						action: 'Export a transcript in clipscript',
					},
					{
						name: 'Get',
						value: 'get_saved_transcript',
						description: 'Read the full text of a transcript in your history',
						action: 'Get a transcript in clipscript',
					},
					{
						name: 'Get Many',
						value: 'list_history',
						description: 'List your saved transcripts, newest first',
						action: 'Get many transcripts in clipscript',
					},
					{
						name: 'Transcribe',
						value: 'get_transcript',
						description:
							'Transcribe one video link. Uses one transcript from your plan unless the video is already in your history.',
						action: 'Transcribe a video in clipscript',
					},
					{
						name: 'Transcribe Many',
						value: 'bulk_transcripts',
						description: 'Transcribe up to 10 video links in one request',
						action: 'Transcribe many videos in clipscript',
					},
				],
				default: 'get_transcript',
				displayOptions: {
					show: {
						resource: ['transcript'],
					},
				},
			},
			{
				displayName: 'Video URL',
				name: 'get_transcript__url',
				type: 'string',
				default: '',
				required: true,
				placeholder: 'https://www.youtube.com/watch?v=...',
				description: 'A YouTube, TikTok, Instagram Reel, Facebook or X video link',
				displayOptions: {
					show: {
						operation: ['get_transcript'],
						resource: ['transcript'],
					},
				},
			},
			{
				displayName: 'Additional Fields',
				name: 'options_get_transcript',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: {
					show: {
						operation: ['get_transcript'],
						resource: ['transcript'],
					},
				},
				options: [
					{
						displayName: 'Timestamps',
						name: 'timestamps',
						type: 'boolean',
						default: false,
						description: 'Whether to start each line with its [mm:ss] time',
					},
				],
			},
			{
				displayName: 'Video URLs',
				name: 'bulk_transcripts__urls',
				type: 'json',
				default: '[]',
				required: true,
				description:
					'A JSON list of 1 to 10 video links, for example ["https://youtu.be/abc", "https://www.tiktok.com/@name/video/123"]',
				displayOptions: {
					show: {
						operation: ['bulk_transcripts'],
						resource: ['transcript'],
					},
				},
			},
			{
				displayName: 'Additional Fields',
				name: 'options_bulk_transcripts',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: {
					show: {
						operation: ['bulk_transcripts'],
						resource: ['transcript'],
					},
				},
				options: [
					{
						displayName: 'Timestamps',
						name: 'timestamps',
						type: 'boolean',
						default: false,
						description: 'Whether to start each line with its [mm:ss] time',
					},
				],
			},
			{
				displayName: 'Transcript Key',
				name: 'get_saved_transcript__key',
				type: 'string',
				default: '',
				required: true,
				placeholder: 'youtube:dQw4w9WgXcQ',
				description: 'The key from Transcribe or Get Many',
				displayOptions: {
					show: {
						operation: ['get_saved_transcript'],
						resource: ['transcript'],
					},
				},
			},
			{
				displayName: 'Additional Fields',
				name: 'options_get_saved_transcript',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: {
					show: {
						operation: ['get_saved_transcript'],
						resource: ['transcript'],
					},
				},
				options: [
					{
						displayName: 'Timestamps',
						name: 'timestamps',
						type: 'boolean',
						default: false,
						description: 'Whether to start each line with its [mm:ss] time',
					},
				],
			},
			{
				displayName: 'Additional Fields',
				name: 'options_list_history',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: {
					show: {
						operation: ['list_history'],
						resource: ['transcript'],
					},
				},
				options: [
					{
						displayName: 'Limit',
						name: 'limit',
						type: 'number',
						default: 50,
						typeOptions: {
							minValue: 1,
							maxValue: 100,
							numberPrecision: 0,
						},
						description: 'Max number of results to return',
					},
				],
			},
			{
				displayName: 'Transcript Key',
				name: 'export_transcript__key',
				type: 'string',
				default: '',
				required: true,
				placeholder: 'youtube:dQw4w9WgXcQ',
				description: 'The key from Transcribe or Get Many',
				displayOptions: {
					show: {
						operation: ['export_transcript'],
						resource: ['transcript'],
					},
				},
			},
			{
				displayName: 'Format',
				name: 'export_transcript__format',
				type: 'options',
				options: [
					{
						name: 'JSON',
						value: 'json',
					},
					{
						name: 'SRT Subtitles',
						value: 'srt',
					},
					{
						name: 'Plain Text',
						value: 'txt',
					},
					{
						name: 'VTT Subtitles',
						value: 'vtt',
					},
				],
				default: 'txt',
				required: true,
				description: 'Plain text works on every plan; SRT, VTT and JSON need Creator or higher',
				displayOptions: {
					show: {
						operation: ['export_transcript'],
						resource: ['transcript'],
					},
				},
			},
			{
				displayName: 'Channel or Profile URL',
				name: 'list_channel_videos__url',
				type: 'string',
				default: '',
				required: true,
				placeholder: 'https://www.youtube.com/@name',
				description: 'A YouTube channel, TikTok profile or Instagram profile link',
				displayOptions: {
					show: {
						operation: ['list_channel_videos'],
						resource: ['channel'],
					},
				},
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		return executeOperations(
			this,
			'https://cliptranscript.app',
			'clipscriptOAuth2Api',
			operations as unknown as Operation[],
			routes as Record<string, ResourceRoute>,
		);
	}
}
