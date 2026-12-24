import {describe, expect, it} from 'vitest';
import {spawnSync} from 'node:child_process';
import {mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {delimiter, dirname, resolve} from 'node:path';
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

/**
 * Runs the real script of the "Both registries must serve this version" step,
 * with curl and sleep replaced. npm lists a version minutes before its tarball
 * can be downloaded, and the 2.1.0 release failed because the check gave up
 * while npm was still processing.
 */
describe('release.yml registry check', () => {
    const release = read('release.yml');
    const step = release.slice(release.indexOf('- name: Both registries must serve this version'));
    const block = step.slice(step.indexOf('run: |\n') + 'run: |\n'.length);
    const lines = block.split('\n');
    const end = lines.findIndex((l) => l.trim() !== '' && !l.startsWith(' '.repeat(10)));
    const script = lines.slice(0, end).map((l) => l.slice(10)).join('\n');

    /** Attempt numbers, counted by sleeps, from which npm lists and serves the version. */
    const run = (listedFrom: number, tarballFrom: number) => {
        const dir = mkdtempSync(resolve(tmpdir(), 'release-check-'));
        try {
            const bin = (name: string, body: string) =>
                writeFileSync(resolve(dir, name), `#!/bin/bash\n${body}\n`, {mode: 0o755});
            writeFileSync(resolve(dir, 'n'), '1');
            bin('sleep', `echo $(( $(cat "${dir}/n") + 1 )) > "${dir}/n"`);
            bin('curl', `
n=$(cat "${dir}/n")
case "${'$'}{@: -1}" in
  *.tgz) [ "$n" -ge ${tarballFrom} ] || exit 22 ;;
  *registry.npmjs.org*)
    if [ "$n" -ge ${listedFrom} ]; then
      echo '{"versions":{"9.9.9":{"dist":{"tarball":"https://registry.npmjs.org/t-9.9.9.tgz"}}}}'
    else
      echo '{"versions":{}}'
    fi ;;
  *jsr.io*) echo '{"versions":{"9.9.9":{}}}' ;;
esac`);
            const res = spawnSync('bash', ['-e', '-c', script], {
                encoding: 'utf8',
                env: {...process.env, PATH: dir + delimiter + process.env.PATH, GITHUB_REF_NAME: 'v9.9.9'},
            });
            return {status: res.status, out: res.stdout, attempts: Number(readFileSync(resolve(dir, 'n'), 'utf8'))};
        } finally {
            rmSync(dir, {recursive: true, force: true});
        }
    };

    it('waits for the tarball, not only for the version to be listed', () => {
        // 2.1.0: listed after about 4 minutes, downloadable after about 8.
        const r = run(17, 33);
        expect(r.status, r.out).toBe(0);
        expect(r.attempts).toBe(33);
    }, 30_000);

    it('fails when the tarball never arrives', () => {
        const r = run(1, 1000);
        expect(r.status).toBe(1);
        expect(r.out).toContain('npm=false jsr=true');
    }, 30_000);
});
