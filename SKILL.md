---
name: nano-banana
description: >
  AI image generation and editing skill using Google Gemini Nano Banana models.
  Use this skill whenever the user wants to generate images from text prompts,
  edit existing images with AI, or create variations using reference images.
  Trigger on: "generate an image", "create a picture", "AI image", "nano banana",
  "generate with gemini", "make me an image of", "edit this image with AI",
  "reimagine this photo", "create a variation", "style transfer",
  or any request involving AI-powered image generation or creative editing.
  Do NOT use this skill for non-AI image operations like resize, crop, rotate,
  format conversion — use the edit-image skill for those instead.
---

# Nano Banana Skill

Generate and edit images using Google's Gemini Nano Banana models via the Gemini API.

## Models

| Name | Model ID | Best for |
|------|----------|----------|
| Nano Banana | `gemini-2.5-flash-image` | Fast prototyping, free tier |
| Nano Banana 2 | `gemini-3.1-flash-image-preview` | General use, 4K support (default) |
| Nano Banana Pro | `gemini-3-pro-image-preview` | Professional quality, text rendering |

## Paths

| Purpose | Path |
|---------|------|
| Script | `~/.claude/skills/nano-banana/scripts/nano-banana.js` |
| Scratchpad | `~/.claude/skills/nano-banana/scratch/` |

## Setup (first time only)

```bash
cd ~/.claude/skills/nano-banana/scripts && npm install
```

Requires a Google API key. Set via environment variable:
```bash
export GEMINI_API_KEY="your-key-here"
```

## CLI Reference

```bash
node ~/.claude/skills/nano-banana/scripts/nano-banana.js [options]
```

### Options

| Option | Example | Description |
|--------|---------|-------------|
| `--prompt, -p` | `--prompt "A cat on the moon"` | Text prompt (required) |
| `--output, -o` | `-o out.png` | Output path (default: scratch/output.png) |
| `--input, -i` | `-i photo.jpg` | Input image to edit |
| `--ref, -r` | `-r ref1.jpg -r ref2.jpg` | Reference images for consistency (up to 14) |
| `--model, -m` | `-m nano-banana-pro` | Model: nano-banana, nano-banana-2 (default), nano-banana-pro |
| `--aspect-ratio` | `--aspect-ratio 16:9` | Ratio: 1:1, 2:3, 3:2, 16:9, 9:16, 1:4, 4:1 |
| `--size` | `--size 2K` | Resolution: 512, 1K, 2K, 4K |
| `--api-key` | `--api-key "..."` | API key (or use GEMINI_API_KEY env var) |

### Quick Examples

```bash
SCRIPT="$HOME/.claude/skills/nano-banana/scripts/nano-banana.js"
SCRATCH="$HOME/.claude/skills/nano-banana/scratch"

# Generate an image
node $SCRIPT -p "A futuristic cityscape at sunset" -o $SCRATCH/city.png

# Generate with specific aspect ratio and resolution
node $SCRIPT -p "Mountain landscape" -o $SCRATCH/landscape.png --aspect-ratio 16:9 --size 2K

# Edit an existing image
node $SCRIPT -p "Make the sky a dramatic sunset" -i photo.jpg -o $SCRATCH/edited.png

# Use reference images for style consistency
node $SCRIPT -p "Group photo in the same art style" -r ref1.jpg -r ref2.jpg -o $SCRATCH/group.png

# Use Nano Banana Pro for highest quality
node $SCRIPT -p "Professional product photo of a watch" -m nano-banana-pro -o $SCRATCH/watch.png --size 4K
```

## How Claude Should Use This Skill

### Step 1 — Choose the right model

- **nano-banana-2** (default): Best balance of speed, quality, and cost. Use for most tasks.
- **nano-banana**: Fastest and cheapest. Use for quick prototypes or when free tier matters.
- **nano-banana-pro**: Highest fidelity, best text rendering, 4K support. Use for professional output.

### Step 2 — Generate to scratchpad

All outputs go to `~/.claude/skills/nano-banana/scratch/`. Use descriptive names:
- `~/.claude/skills/nano-banana/scratch/concept-v1.png`
- `~/.claude/skills/nano-banana/scratch/edited-sunset.png`
- `~/.claude/skills/nano-banana/scratch/final.png`

### Step 3 — Deliver to working directory

Copy the final result to the user's current working directory:
```bash
cp ~/.claude/skills/nano-banana/scratch/final.png ./result.png
```

### Step 4 — Combine with edit-image skill if needed

Use the **edit-image** skill for post-processing (resize, crop, format conversion, rounded corners, etc.):
```bash
# Generate with nano-banana, then post-process with edit-image
node $HOME/.claude/skills/nano-banana/scripts/nano-banana.js -p "Logo design" -o $SCRATCH/raw.png
node $HOME/.claude/skills/edit-image/scripts/image-sharp.js -i $SCRATCH/raw.png -o ./logo.webp --resize 512x --format webp
```

### Error handling

- **No API key**: Set `GEMINI_API_KEY` env var or pass `--api-key`
- **No image returned**: Try adjusting the prompt; some content may be filtered by safety policies
- **Rate limits**: Nano Banana free tier allows ~500 images/day; upgrade to paid for higher limits
