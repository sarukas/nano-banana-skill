#!/usr/bin/env node
/**
 * nano-banana.js
 * CLI image generation & editing tool powered by Google Gemini Nano Banana models
 * Usage: node nano-banana.js --prompt "..." [--input image.jpg] [--output out.png] [options]
 */

import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Bootstrap: auto-install dependencies if node_modules is missing
if (!fs.existsSync(path.join(__dirname, 'node_modules'))) {
  process.stderr.write('node_modules not found — running npm install...\n');
  execSync('npm install --silent', { cwd: __dirname, stdio: 'inherit' });
  process.stderr.write('Dependencies installed.\n');
}

import yargs from 'yargs';
import { hideBin } from 'yargs/helpers';
import { GoogleGenAI } from '@google/genai';

// ---------------------------------------------------------------------------
// CLI argument definition
// ---------------------------------------------------------------------------
const argv = yargs(hideBin(process.argv))
  .usage('Usage: $0 --prompt "..." [options]')
  .example('$0 --prompt "A cat on the moon" -o out.png', 'Generate an image')
  .example('$0 --prompt "Make the sky sunset" -i photo.jpg -o edited.png', 'Edit an image')
  .example('$0 --prompt "Group photo" -r ref1.jpg -r ref2.jpg -o out.png', 'Multi-reference generation')

  // Core
  .option('prompt',  { alias: 'p', type: 'string', description: 'Text prompt for generation or editing (required)', demandOption: true })
  .option('output',  { alias: 'o', type: 'string', description: 'Output image path (default: scratch/output.png)' })

  // Input images
  .option('input',   { alias: 'i', type: 'string', description: 'Input image to edit' })
  .option('ref',     { alias: 'r', type: 'array',  description: 'Reference image(s) for style/subject consistency (up to 14)' })

  // Model selection
  .option('model',   { alias: 'm', type: 'string', default: 'nano-banana-2',
    description: 'Model: nano-banana | nano-banana-2 | nano-banana-pro' })

  // Image config
  .option('aspect-ratio', { type: 'string', default: '1:1',
    description: 'Aspect ratio: 1:1, 1:4, 2:3, 3:2, 4:1, 16:9, 9:16' })
  .option('size',    { type: 'string', default: '1K',
    description: 'Image size: 512, 1K, 2K, 4K (4K only for pro/nano-banana-2)' })

  // API config
  .option('api-key', { type: 'string', description: 'Google API key (or set GEMINI_API_KEY / GOOGLE_API_KEY env var)' })

  .help('h').alias('h', 'help')
  .argv;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function die(msg) {
  console.error(`ERROR: ${msg}`);
  process.exit(1);
}

function resolveModel(name) {
  const models = {
    'nano-banana':     'gemini-2.5-flash-image',
    'nano-banana-2':   'gemini-3.1-flash-image-preview',
    'nano-banana-pro': 'gemini-3-pro-image-preview',
  };
  return models[name] || name; // allow passing raw model ID too
}

function getApiKey() {
  return argv['api-key']
    || process.env.GEMINI_API_KEY
    || process.env.GOOGLE_API_KEY
    || null;
}

function loadImageAsBase64(filePath) {
  if (!fs.existsSync(filePath)) die(`Image not found: ${filePath}`);
  const data = fs.readFileSync(filePath);
  const ext = path.extname(filePath).slice(1).toLowerCase();
  const mimeMap = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', avif: 'image/avif' };
  const mimeType = mimeMap[ext] || 'image/png';
  return { inlineData: { data: data.toString('base64'), mimeType } };
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
async function main() {
  const apiKey = getApiKey();
  if (!apiKey) die('No API key found. Set GEMINI_API_KEY env var or pass --api-key');

  const ai = new GoogleGenAI({ apiKey });
  const modelId = resolveModel(argv.model);

  // Build contents array
  const contents = [];

  // Add input image (for editing)
  if (argv.input) {
    contents.push(loadImageAsBase64(argv.input));
  }

  // Add reference images
  if (argv.ref && argv.ref.length > 0) {
    if (argv.ref.length > 14) die('Maximum 14 reference images allowed');
    for (const refPath of argv.ref) {
      contents.push(loadImageAsBase64(refPath));
    }
  }

  // Add text prompt
  contents.push(argv.prompt);

  // Config
  const config = {
    responseModalities: ['TEXT', 'IMAGE'],
    imageConfig: {
      aspectRatio: argv['aspect-ratio'],
      imageSize: argv.size,
    },
  };

  // Generate
  process.stderr.write(`Generating with ${modelId} (${argv['aspect-ratio']}, ${argv.size})...\n`);
  const response = await ai.models.generateContent({
    model: modelId,
    contents,
    config,
  });

  // Process response
  const outputPath = argv.output || path.join(__dirname, '..', 'scratch', 'output.png');
  const outDir = path.dirname(path.resolve(outputPath));
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

  let savedImage = false;
  let responseText = null;

  for (const part of response.candidates[0].content.parts) {
    if (part.text) {
      responseText = part.text;
    } else if (part.inlineData) {
      const buffer = Buffer.from(part.inlineData.data, 'base64');
      fs.writeFileSync(outputPath, buffer);
      savedImage = true;
    }
  }

  if (!savedImage) {
    die('No image was returned by the model. Try adjusting your prompt.');
  }

  const outSize = fs.statSync(outputPath).size;
  const result = {
    success: true,
    output: outputPath,
    model: modelId,
    aspectRatio: argv['aspect-ratio'],
    imageSize: argv.size,
    fileSizeKB: Math.round(outSize / 1024),
  };
  if (responseText) result.text = responseText;

  console.log(JSON.stringify(result, null, 2));
}

main().catch(err => {
  console.error(`ERROR: ${err.message}`);
  process.exit(1);
});
