# nano-banana-skill

A Claude Code skill for AI image generation and editing using Google's [Nano Banana](https://ai.google.dev/gemini-api/docs/image-generation) models (Gemini Image API).

## What it does

Gives Claude a CLI tool to generate images from text prompts, edit existing images with AI, and create variations using reference images — all powered by Google's Gemini Nano Banana models.

## Models supported

| Name | Model ID | Best for |
|------|----------|----------|
| Nano Banana | `gemini-2.5-flash-image` | Fast prototyping, free tier |
| Nano Banana 2 | `gemini-3.1-flash-image-preview` | General use, 4K support (default) |
| Nano Banana Pro | `gemini-3-pro-image-preview` | Professional quality, text rendering |

## Install

```bash
git clone https://github.com/sarukas/nano-banana-skill.git ~/.claude/skills/nano-banana
cd ~/.claude/skills/nano-banana/scripts && npm install
```

## API Key

Requires a Google API key from [Google AI Studio](https://aistudio.google.com/apikey).

```bash
export GEMINI_API_KEY="your-key-here"
```

## Usage

```bash
SCRIPT="$HOME/.claude/skills/nano-banana/scripts/nano-banana.js"
SCRATCH="$HOME/.claude/skills/nano-banana/scratch"

# Generate an image from text
node $SCRIPT -p "A futuristic cityscape at sunset" -o $SCRATCH/city.png

# Generate with specific aspect ratio and resolution
node $SCRIPT -p "Mountain landscape" -o $SCRATCH/landscape.png --aspect-ratio 16:9 --size 2K

# Edit an existing image
node $SCRIPT -p "Make the sky a dramatic sunset" -i photo.jpg -o $SCRATCH/edited.png

# Use reference images for style consistency
node $SCRIPT -p "Group photo in the same style" -r ref1.jpg -r ref2.jpg -o $SCRATCH/group.png

# Use Nano Banana Pro for highest quality
node $SCRIPT -p "Professional product photo" -m nano-banana-pro -o $SCRATCH/product.png --size 4K
```

## CLI Options

| Option | Example | Description |
|--------|---------|-------------|
| `--prompt, -p` | `-p "A cat on the moon"` | Text prompt (required) |
| `--output, -o` | `-o out.png` | Output path |
| `--input, -i` | `-i photo.jpg` | Input image to edit |
| `--ref, -r` | `-r ref1.jpg -r ref2.jpg` | Reference images (up to 14) |
| `--model, -m` | `-m nano-banana-pro` | Model selection |
| `--aspect-ratio` | `--aspect-ratio 16:9` | 1:1, 2:3, 3:2, 16:9, 9:16, 1:4, 4:1 |
| `--size` | `--size 2K` | 512, 1K, 2K, 4K |
| `--api-key` | `--api-key "..."` | API key (or use env var) |

## Structure

```
nano-banana-skill/
├── SKILL.md          ← Claude skill instructions
├── scratch/          ← working directory (gitignored contents)
└── scripts/
    ├── nano-banana.js
    └── package.json
```

## Requirements

- Node.js >= 18
- npm (for `@google/genai` and `yargs` dependencies)
- Google API key with Gemini API access

## License

MIT
