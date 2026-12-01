import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Checks reference links only: `url` / `references` fields in the JSON content and
 * Markdown links in topic summaries. URLs inside question text (examples) are ignored.
 */
const contentDir = fileURLToPath(new URL('../src/content/', import.meta.url));
const MARKDOWN_LINK = /\]\((https:\/\/[^)\s]+)\)/g;
/** Hosts that refuse automated requests; listed as not verified. */
const SKIP_HOSTS = ['www.youtube.com', 'youtube.com', 'youtu.be'];

function listFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? listFiles(path) : [path];
  });
}

function collectJsonRefs(node: unknown, out: Set<string>): void {
  if (Array.isArray(node)) {
    for (const item of node) collectJsonRefs(item, out);
    return;
  }
  if (!node || typeof node !== 'object') return;
  for (const [key, value] of Object.entries(node)) {
    if (key === 'url' && typeof value === 'string') out.add(value);
    else if (key === 'references' && Array.isArray(value)) {
      for (const ref of value) if (typeof ref === 'string') out.add(ref);
      collectJsonRefs(value, out);
    } else collectJsonRefs(value, out);
  }
}

const urls = new Set<string>();
for (const file of listFiles(contentDir)) {
  const text = readFileSync(file, 'utf8');
  if (file.endsWith('.json')) collectJsonRefs(JSON.parse(text), urls);
  else if (file.endsWith('.md')) for (const m of text.matchAll(MARKDOWN_LINK)) urls.add(m[1]);
}

const skipped = [...urls].filter((u) => SKIP_HOSTS.includes(new URL(u).host));
const toCheck = [...urls].filter((u) => !skipped.includes(u)).sort();

async function check(url: string, attempts = 3): Promise<{ url: string; status: number | string }> {
  let last: number | string = 'erro';
  for (let i = 0; i < attempts; i += 1) {
    try {
      const res = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(20_000) });
      if (res.status === 200 || res.status === 404) return { url, status: res.status };
      last = res.status;
    } catch (err) {
      const e = err as Error & { cause?: { code?: string } };
      last = e.cause?.code ?? e.name;
    }
    await new Promise((r) => setTimeout(r, 1000 * (i + 1)));
  }
  return { url, status: last };
}

const results: { url: string; status: number | string }[] = [];
const queue = [...toCheck];
await Promise.all(
  Array.from({ length: 4 }, async () => {
    for (let url = queue.shift(); url; url = queue.shift()) results.push(await check(url));
  }),
);

const broken = results.filter((r) => r.status !== 200).sort((a, b) => a.url.localeCompare(b.url));
console.log(`Links verificados: ${results.length}`);
if (skipped.length) console.log(`Não verificados (host bloqueia acesso automatizado): ${skipped.join(', ')}`);
if (broken.length) {
  console.error(`Com problema (${broken.length}):`);
  for (const b of broken) console.error(`  ${b.status} ${b.url}`);
  process.exit(1);
}
console.log('Todos os links verificados responderam 200.');
