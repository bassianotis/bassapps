#!/usr/bin/env node
// Fails when a file kept the same as Mail's differs from it. The pairs are the lines "`ours` = `Mail's`" in CLAUDE.md,
// so the list lives in one place. Mail's working repo is at ../electronic-mail-v2 (MAIL_REPO says otherwise).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const mail = path.resolve(here, process.env.MAIL_REPO ?? '../electronic-mail-v2');
const notes = path.join(here, 'CLAUDE.md');
if (!fs.existsSync(notes) || !fs.existsSync(mail)) {
    console.log(`Nothing checked: ${fs.existsSync(notes) ? `Mail's repo isn't at ${mail} (set MAIL_REPO)` : 'the list of shared files (CLAUDE.md) isn’t in this copy'}.`);
    process.exit(0);
}

const pairs = [...fs.readFileSync(notes, 'utf8').matchAll(/^\s*- `([^`]+)` = `([^`]+)`\s*$/gm)].map(m => [m[1], m[2]]);
const problems = pairs.length ? [] : ['CLAUDE.md lists no pairs (one a line: - `ours` = `Mail\'s`)'];
for (const [ours, theirs] of pairs) {
    const a = path.join(here, ours), b = path.join(mail, theirs);
    if (!fs.existsSync(a)) problems.push(`${ours}: missing here`);
    else if (!fs.existsSync(b)) problems.push(`${ours}: Mail has no ${theirs}`);
    else if (!fs.readFileSync(a).equals(fs.readFileSync(b))) problems.push(`${ours}: differs from Mail's ${theirs}`);
}
if (problems.length) { console.error(`Files shared with Mail have drifted:\n  ${problems.join('\n  ')}`); process.exit(1); }
console.log(`All ${pairs.length} files shared with Mail match.`);
