import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const skill = path.join(repo, 'skills/omarchy-plugin-scaffold');
const generator = path.join(skill, 'scripts/new_repository.mjs');
const identity = ['--owner', 'tester', '--repo', 'omarchy-example', '--slug', 'example', '--name', 'Example & "Friends"', '--author', 'Test Author', '--id', 'io.github.tester.example', '--year', '2026'];
const read = p => JSON.parse(fs.readFileSync(p, 'utf8'));
const run = (args, cwd) => spawnSync(process.execPath, args, { cwd, encoding: 'utf8', env: { ...process.env, HTTP_PROXY: 'http://127.0.0.1:1', HTTPS_PROXY: 'http://127.0.0.1:1' } });
function temporary(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'repository template '));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}
function generate(t) {
  const parent = temporary(t);
  const output = path.join(parent, 'new plugin');
  const result = run([generator, '--output', output, ...identity], parent);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /PASS: plugin/);
  return output;
}

test('a local preview link passes only once the capture exists', t => {
  const output = generate(t);
  fs.appendFileSync(path.join(output, 'README.md'), '\n![Plugin](preview.png)\n');
  assert.notEqual(run(['scripts/check.mjs'], output).status, 0);
  fs.writeFileSync(path.join(output, 'preview.png'), Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=', 'base64'));
  const checked = run(['scripts/check.mjs'], output);
  assert.equal(checked.status, 0, checked.stderr);
});

test('complete pinned snapshot verifies without a network request', () => {
  const result = run([generator, '--check'], os.tmpdir());
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /Verified 41 template files at f99681e69937d21c2d4414ac9f65a0fd01fea714/);
});

test('generates initialized project, identity, provenance and executable tests in a path with spaces', t => {
  const output = generate(t);
  const manifest = read(path.join(output, 'manifest.json'));
  assert.equal(manifest.id, 'io.github.tester.example');
  assert.equal(manifest.name, 'Example & "Friends"');
  assert.deepEqual(manifest.entryPoints, { barWidget: 'StarterWidget.qml' });
  assert(fs.readFileSync(path.join(output, 'StarterWidget.qml'), 'utf8').includes('io.github.tester.example'));
  assert.equal(read(path.join(output, '.template/project.json')).initialized, true);
  assert.equal(read(path.join(output, '.template/source.json')).commit, 'f99681e69937d21c2d4414ac9f65a0fd01fea714');
  assert.equal(read(path.join(output, '.template/source.json')).integrationVersion, 4);
  assert.match(fs.readFileSync(path.join(output, 'README.md'), 'utf8'), /preview\.gif/);
  assert(!fs.existsSync(path.join(output, '.git')));
  assert.equal(read(path.join(output, 'docs/ACCEPTANCE.json')).status, 'not-run');
  if (process.platform !== 'win32') assert(fs.statSync(path.join(output, 'tests/run')).mode & 0o111);
  const tests = run(['--test', 'tests/template.test.mjs'], output);
  assert.equal(tests.status, 0, tests.stdout + tests.stderr);
  const preview = run(['scripts/github.mjs'], output);
  assert.equal(preview.status, 0, preview.stderr);
  const policy = JSON.parse(preview.stdout);
  assert.equal(policy.repository, 'tester/omarchy-example');
  assert.deepEqual(policy.ruleset.rules.find(r => r.type === 'required_status_checks').parameters.required_status_checks, [{ context: 'verify' }]);
  assert.match(policy.note, /Dry run/);
  fs.unlinkSync(path.join(output, 'manifest.json'));
  assert.notEqual(run(['scripts/check.mjs'], output).status, 0, 'check CLI must execute even when its path contains spaces');
});

test('installed checkout omits agent instructions and still passes its checks', t => {
  const output = generate(t);
  const paths = fs.readdirSync(output, {recursive:true}).map(p => String(p).split(path.sep).join('/'));
  assert(!paths.some(p => /(^|\/)(AGENTS|CLAUDE|HANDOFF)\.md$/.test(p)));
  assert(!Object.hasOwn(read(path.join(output, '.template/receipt.json')), 'AGENTS.md'));
  assert(!paths.some(p => p.endsWith('.omarchy-workbench.json')));
  assert(!Object.hasOwn(read(path.join(output, '.template/receipt.json')), '.omarchy-workbench.json'));
  for (const prefix of ['', '.template/blueprint/']) {
    for (const relative of ['ARCHITECTURE.md', 'docs/DEVELOPMENT.md']) {
      assert(!/workbench/i.test(fs.readFileSync(path.join(output, prefix + relative), 'utf8')));
    }
  }
  const git = args => {
    const result = spawnSync('git', args, {cwd:output, encoding:'utf8'});
    assert.equal(result.status, 0, result.stderr);
  };
  git(['init']);
  git(['add', '.']);
  git(['-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', 'commit', '-m', 'Fixture']);
  const installed = path.join(path.dirname(output), 'installed');
  git(['clone', '--quiet', output, installed]);
  const reinitialized = run(['scripts/init.mjs', ...identity], installed);
  assert.equal(reinitialized.status, 0, reinitialized.stderr);
  assert.match(reinitialized.stdout, /Already initialized/);
  assert(!fs.existsSync(path.join(installed, 'AGENTS.md')));
  assert(!fs.existsSync(path.join(installed, '.omarchy-workbench.json')));
  assert(!fs.existsSync(path.join(installed, '.template/blueprint/.omarchy-workbench.json')));
  assert(!fs.existsSync(path.join(installed, '.template/blueprint/AGENTS.md')));
  assert.equal(run(['scripts/check.mjs'], installed).status, 0);
  const installedTests = run(['--test', 'tests/template.test.mjs'], installed);
  assert.equal(installedTests.status, 0, installedTests.stdout + installedTests.stderr);
  const checked = spawnSync('python3', [path.join(repo, 'skills/omarchy-plugin-test/scripts/validate_plugin.py'), '--json', '--security', installed], {encoding:'utf8'});
  assert.equal(checked.status, 0, checked.stdout + checked.stderr);
  assert(!JSON.parse(checked.stdout).security.capabilities.some(c => c.code.startsWith('agent-')));
});

test('existing empty directory, edited project, file and dangling symlink are preserved', t => {
  const parent = temporary(t);
  const output = path.join(parent, 'existing');
  fs.mkdirSync(output);
  const invoke = () => run([generator, '--output', output, ...identity], parent);
  assert.notEqual(invoke().status, 0);
  assert.deepEqual(fs.readdirSync(output), []);
  fs.writeFileSync(path.join(output, 'mine'), 'user edit');
  assert.notEqual(invoke().status, 0);
  assert.equal(fs.readFileSync(path.join(output, 'mine'), 'utf8'), 'user edit');
  fs.rmSync(output, { recursive: true });
  fs.writeFileSync(output, 'user file');
  assert.notEqual(invoke().status, 0);
  assert.equal(fs.readFileSync(output, 'utf8'), 'user file');
  fs.unlinkSync(output);
  try { fs.symlinkSync(path.join(parent, 'missing'), output, 'junction'); }
  catch (e) { if (process.platform === 'win32' && e.code === 'EPERM') return; throw e; }
  assert.notEqual(invoke().status, 0);
  assert(fs.lstatSync(output).isSymbolicLink());
});

test('invalid identity leaves destination absent', t => {
  const parent = temporary(t);
  const output = path.join(parent, 'invalid');
  const invalid = identity.slice();
  invalid[invalid.indexOf('--id') + 1] = 'omarchy.reserved.plugin';
  const result = run([generator, '--output', output, ...invalid], parent);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /reverse-domain/);
  assert(!fs.existsSync(output));
});

test('relocated skill works alone; corrupt or extra assets fail before generating', t => {
  const parent = temporary(t);
  const installed = path.join(parent, 'renamed-skill');
  fs.cpSync(skill, installed, { recursive: true });
  const command = path.join(installed, 'scripts/new_repository.mjs');
  const output = path.join(parent, 'independent');
  assert.equal(run([command, '--output', output, ...identity], parent).status, 0);
  const starter = path.join(installed, 'assets/repository-template/README.md');
  const original = fs.readFileSync(starter);
  fs.appendFileSync(starter, 'tampered');
  const rejected = path.join(parent, 'rejected');
  const attempt = () => run([command, '--output', rejected, ...identity], parent);
  assert.match(attempt().stderr, /checksum mismatch/);
  assert(!fs.existsSync(rejected));
  fs.writeFileSync(starter, original);
  fs.writeFileSync(path.join(installed, 'assets/repository-template/untracked'), 'unexpected');
  assert.match(attempt().stderr, /inventory differs/);
  assert(!fs.existsSync(rejected));
});
