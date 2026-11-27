# Clipscript for n8n

Video transcripts in your n8n workflows: transcribe YouTube, TikTok, Instagram Reels, Facebook and X videos to text from a link with the [Clipscript](https://cliptranscript.app) REST API, then export TXT, SRT, VTT or JSON subtitle files. This community node sends ordinary HTTP resource requests and returns JSON responses. It does not connect to an MCP server or use JSON-RPC.

## Installation

Install `n8n-nodes-clipscript` from **Settings → Community nodes** in your n8n instance. You can also install the npm package in a self-hosted n8n installation.

## Authentication

Create the **Clipscript OAuth2 API** credential, select **Connect my account**, sign in to Clipscript, and approve the connection. Credentials use dynamic registration, OAuth authorization code flow, PKCE, expiring access tokens, and refresh tokens. The API resource is `https://cliptranscript.app/v1`; REST tokens are separate from MCP tokens. Disconnect at any time from `https://cliptranscript.app/oauth/n8n/connections`.

A free Clipscript account includes 5 transcripts, no card needed. Paid plans include more transcripts each month, subtitle files, bulk links and channel import: see [pricing](https://cliptranscript.app/pricing/).

## Resources and operations

Choose a **Resource**, then an **Operation**. Only operations and input fields for that resource are shown. Resources: Account, Channel, Transcript.

| Operation                    | HTTP request                      | What it does                                                                                             |
| ---------------------------- | --------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Account → Get Usage          | `GET /v1/account`                 | Your plan, transcripts used and left, and the features your plan includes.                               |
| Transcript → Transcribe      | `POST /v1/transcripts`            | Transcribes one video link, with optional `[mm:ss]` timestamps. Videos already in your history are free. |
| Transcript → Transcribe Many | `POST /v1/transcripts/bulk`       | Transcribes up to 10 video links in one request and returns a result for each link.                      |
| Transcript → Get Many        | `GET /v1/transcripts`             | Your saved transcripts, newest first.                                                                    |
| Transcript → Get             | `GET /v1/transcripts/:key`        | The full text of a saved transcript by its key, such as `youtube:dQw4w9WgXcQ`.                           |
| Transcript → Export          | `GET /v1/transcripts/:key/export` | A saved transcript as a TXT, SRT, VTT or JSON file's contents, ready to write to a file or upload.       |
| Channel → Get Videos         | `GET /v1/channel-videos`          | The latest videos of a YouTube channel, TikTok profile or Instagram profile, to pass to Transcribe Many. |

Each new video uses one transcript from your plan. Videos already in your history, failed links and videos without speech use nothing. Reading and exporting saved transcripts and listing channel videos are free.

## Example

Transcribe a video, then save it as an SRT subtitle file.

1. **Transcript → Transcribe** with **Video URL** `https://www.youtube.com/watch?v=jNQXAC9IVRw`. The output (trimmed):

   ```json
   {
   	"key": "youtube:jNQXAC9IVRw",
   	"platform": "youtube",
   	"title": "Me at the zoo",
   	"language": "en",
   	"duration": 19,
   	"words": 37,
   	"cached": false,
   	"status": "ok",
   	"text": "All right, so here we are in front of the elephants...",
   	"usage": { "used": 3, "limit": 400, "period": "2026-11" }
   }
   ```

2. **Transcript → Export** with **Transcript Key** `{{ $json.key }}` (here `youtube:jNQXAC9IVRw`, the key from step 1) and **Format** `SRT Subtitles`. The output (trimmed):

   ```json
   {
   	"filename": "Me-at-the-zoo.srt",
   	"format": "srt",
   	"content": "1\n00:00:00,000 --> 00:00:04,000\nAll right, so here we are...\n",
   	"truncated": false
   }
   ```

   Pass `content` to a **Convert to File** or cloud storage node to save the `.srt` file.

The package also ships [`examples/channel-to-transcripts.json`](examples/channel-to-transcripts.json): it lists a YouTube channel's latest videos and transcribes five of them. To use it, open a new workflow in n8n, choose **Import from File** in the workflow menu (or paste the JSON onto the canvas), then select your Clipscript credential on both Clipscript nodes.

## Workflow behavior

Each input item produces one linked output item with the original response. Plan limits (allowance used, a format or feature that needs a higher plan) fail the item with the HTTP status; enable **Continue On Fail** to keep going. HTTP errors omit credentials and raw request headers. Requests use the fixed product API origin, encode resource identifiers, and do not follow redirects.

A typical workflow: **Channel → Get Videos** for a creator, pass the links to **Transcript → Transcribe Many**, then write each transcript to a sheet, a document or an AI summary step.

## Development and support

Run `npm ci --ignore-scripts`, `npm test`, and `npm run review` to build and validate the package with the n8n node CLI and community package scanner. Source and release automation: [cliptranscript/n8n-nodes-clipscript](https://github.com/cliptranscript/n8n-nodes-clipscript). Report node issues in [GitHub Issues](https://github.com/cliptranscript/n8n-nodes-clipscript/issues).

Product: [Clipscript](https://cliptranscript.app) · [API docs](https://cliptranscript.app/developers/) · [Privacy](https://cliptranscript.app/privacy/)

MIT license.
