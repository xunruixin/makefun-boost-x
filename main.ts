// Entry program (Node 22, standard library only): copies POSTS.json from the
// repository root to the output directory and exits 0.
import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

// Validate the hand-in before copying: 1-4 post URLs, one X account,
// each a status link with a distinct id.
const POST_URL = /^https:\/\/x\.com\/([A-Za-z0-9_]+)\/status\/(\d+)$/;
function validatePosts(path: string): void {
  const data = JSON.parse(readFileSync(path, 'utf8')) as { posts?: unknown };
  if (!Array.isArray(data.posts) || data.posts.length < 1 || data.posts.length > 4) {
    throw new Error('POSTS.json must list between 1 and 4 posts');
  }
  const accounts = new Set<string>();
  const ids = new Set<string>();
  for (const post of data.posts) {
    const match = typeof post === 'string' ? POST_URL.exec(post) : null;
    if (!match) throw new Error(`not an X status URL: ${String(post)}`);
    accounts.add(match[1].toLowerCase());
    if (ids.has(match[2])) throw new Error(`duplicate post id: ${match[2]}`);
    ids.add(match[2]);
  }
  if (accounts.size !== 1) throw new Error('all posts must come from one X account');
}

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  validatePosts(join(BOT_DIR, 'POSTS.json'));
  copyFileSync(join(BOT_DIR, 'POSTS.json'), join(OUTPUT_DIR, 'POSTS.json'));
  console.log('POSTS.json validated and copied to the output directory');
} catch (err) {
  console.error(`POSTS.json could not be handed in from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}
