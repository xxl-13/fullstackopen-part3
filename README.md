# Caption Export

Turn a public video URL into an SRT file for a media player or a WebVTT track for a web page. This Node.js command-line tool uses the official [Supadata](https://supadata.ai/r/WD0688TG) JavaScript SDK to fetch existing timed captions. It can also convert a saved JSON transcript offline.

The Supadata link is a personal referral link. The maintainer may earn API credits for publishing this project.

## Try it offline

Use Node.js 22 or newer. No database or API key is needed for this example.

```sh
npm ci
npm test
node cli.js example.json demo.srt
node cli.js example.json demo.vtt
```

The first cue in demo.srt looks like this.

```text
1
00:00:01,250 --> 00:00:03,450
The last train leaves at midnight.
```

For your own JSON, supply an array of objects with text, offset and duration, or a transcript object with that array in content. Both timing fields use milliseconds. The exporter sorts cues by start time, skips empty text, and refuses to overwrite existing files.

## Export video captions

Create a local .env file containing `SUPADATA_API_KEY=your_own_key`. Keep the key private. Quote the URL so your shell preserves query parameters.

```sh
node --env-file=.env cli.js 'https://www.youtube.com/watch?v=jNQXAC9IVRw' captions.vtt
```

Each remote export sends the video URL to Supadata and may consume API credits. The SDK uses native mode with text set to false. If there is no accessible caption track, try another video. Use content you have permission to process.

For an HTML video player, place the VTT file next to your page and add a track inside the video element. Choose the appropriate language for your captions.

```html
<track kind="captions" src="captions.vtt" srclang="en" label="English" default>
```

## Project history

This repository previously hosted a phonebook exercise. The last version of that exercise remains at commit 9a42b60.
