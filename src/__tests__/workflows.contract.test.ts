import {describe, expect, it} from 'vitest';
import {readdirSync, readFileSync} from 'node:fs';
import {dirname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

/**
 * The shape of the CI and release workflows.
 *
 * Actions are pinned to a commit SHA with the tag in a trailing comment: a tag
 * can be moved to different code, a SHA cannot, and Dependabot moves SHA and
 * comment together. The release job refuses a tag that is not on main or does
 * not match the manifests before it installs or publishes anything.
 */
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const DIR = resolve(ROOT, '.github/workflows');
const files = readdirSync(DIR).filter((f) => /\.ya?ml$/.test(f));
const read = (f: string) => readFileSync(resolve(DIR, f), 'utf8');

const usesLines = (src: string) =>
  src.split('\n').filter((l) => /^\s*(- )?uses:/.test(l) && !/uses:\s*(\.\/|docker:\/\/)/.test(l));
const PINNED = /uses: [\w.-]+\/[\w./-]+@[0-9a-f]{40} # \S+$/;

describe('workflows', () => {
    it.each(files)('%s pins every action to a commit SHA, with the ref in a comment', (f) => {
        const uses = usesLines(read(f));
        expect(uses.length).toBeGreaterThan(0);
        for (const l of uses) expect(l, l).toMatch(PINNED);
    });

    it.each(files)('%s gives the workflow token read access by default', (f) => {
        expect(read(f)).toMatch(/^permissions:\n {2}contents: read\n/m);
    });

    it('Dependabot keeps the pinned actions current', () => {
        const cfg = readFileSync(resolve(ROOT, '.github/dependabot.yml'), 'utf8');
        expect(cfg).toMatch(/package-ecosystem: github-actions/);
        expect(cfg).toMatch(/interval: weekly/);
    });
});

describe('release.yml', () => {
    const release = read('release.yml');
    const at = (s: string) => {
        const i = release.indexOf(s);
        expect(i, `release.yml does not contain: ${s}`).toBeGreaterThan(-1);
        return i;
    };

    it('checks the tagged commit is on main before installing or publishing', () => {
        const check = at('git merge-base --is-ancestor "$COMMIT" origin/main');
        expect(at('fetch-depth: 0')).toBeLessThan(check);
        expect(at("git fetch --no-tags origin '+refs/heads/main:refs/remotes/origin/main'")).toBeLessThan(check);
        expect(check).toBeLessThan(at('npm ci'));
        expect(check).toBeLessThan(at('npm publish'));
    });

    it('checks the tag against both manifests before publishing', () => {
        expect(at('Tag must match both manifests')).toBeLessThan(at('npm publish'));
    });

    it('asks for write access on the release job only', () => {
        expect(release).toMatch(/^ {4}permissions:\n {6}contents: write\n(?: {6}#.*\n)* {6}id-token: write\n/m);
    });
});
