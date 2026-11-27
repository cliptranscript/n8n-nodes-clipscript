import type { ICredentialType, INodeProperties } from 'n8n-workflow';

export class ClipscriptOAuth2Api implements ICredentialType {
	name = 'clipscriptOAuth2Api';
	displayName = 'Clipscript OAuth2 API';
	documentationUrl = 'https://github.com/cliptranscript/n8n-nodes-clipscript#authentication';
	icon = { light: 'file:clipscript.svg', dark: 'file:clipscript.svg' } as const;
	extends = ['oAuth2Api'];
	properties: INodeProperties[] = [
		{
			displayName: 'Use Dynamic Client Registration',
			name: 'useDynamicClientRegistration',
			type: 'hidden',
			default: true,
		},
		{
			displayName: 'Server URL',
			name: 'serverUrl',
			type: 'hidden',
			default: 'https://cliptranscript.app/v1',
		},
		{
			displayName: 'Resource URL',
			name: 'resourceUrl',
			type: 'hidden',
			default: 'https://cliptranscript.app/v1',
		},
	];
}
