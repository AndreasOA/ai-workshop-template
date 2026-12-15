/**
 * Prepares a git worktree per task, so two implementers can work at once without sharing files, port or database.
 * Needs only Node, so it is the same on macOS, Windows and Linux. The main session runs it (AGENTS.md).
 * It never reads, copies or prints .env, never pushes, and never deletes unmerged work without --discard-work.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { parseArgs } from 'node:util';

const USAGE = `Aufruf, im Projektordner:
  node scripts/worktree.mjs create <task-id> [--from <ref>]   Worktree und Branch anlegen oder auffrischen
  node scripts/worktree.mjs run -- <befehl>                   Befehl mit E2E_PORT und Test-Datenbank des Worktrees
  node scripts/worktree.mjs remove <task-id> [--discard-work] Worktree, Branch und Test-Datenbank entfernen`;

const MAIN = 'main';
// 8765 stays free for the main folder.
const FIRST_PORT = 8766;
const LAST_PORT = 8865;
const isWindows = process.platform === 'win32';
// uv uses only installed Python versions: a new one needs the person's yes.
const UV_ENV = { ...process.env, UV_PYTHON_DOWNLOADS: 'never' };

/** An expected problem: printed without a stack trace, exit code 1. */
class UserError extends Error {}

/**
 * Runs a program and returns its result without throwing.
 * @param {string} program Program name; on Windows npm and npx are .cmd files and need a shell.
 * @param {string[]} args Arguments.
 * @param {import('node:child_process').SpawnSyncOptions} [options] Options for spawnSync.
 * @returns {{ok: boolean, out: string, err: string, status: number | null, missing: boolean}} Trimmed output and status.
 */
function tryRun(program, args, options = {}) {
  const settings = { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, ...options };
  const viaShell = isWindows && !['git', 'gh', 'docker', 'uv'].includes(program) && !path.isAbsolute(program);
  const result = viaShell
    ? spawnSync([program, ...args].map(quoteForCmd).join(' '), { ...settings, shell: true })
    : spawnSync(program, args, settings);
  return {
    ok: result.status === 0,
    out: (result.stdout ?? '').trim(),
    err: (result.stderr ?? '').trim(),
    status: result.status,
    missing: result.error?.code === 'ENOENT',
  };
}

/** Quotes one argument for cmd.exe when it holds a special character. @param {string} arg Argument. @returns {string} Quoted. */
function quoteForCmd(arg) {
  return /^[\w@%+=:,./\\-]+$/.test(arg) ? arg : `"${arg.replaceAll('"', '""')}"`;
}

/**
 * Runs a program and stops with its error output when it fails. Parameters as in tryRun.
 * @returns {string} Trimmed standard output.
 */
function mustRun(program, args, cwd, env = process.env) {
  const result = tryRun(program, args, { cwd, env });
  if (result.ok) return result.out;
  const reason = result.missing ? `${program} ist nicht installiert` : result.err || result.out;
  throw new UserError(`Fehlgeschlagen: ${program} ${args.join(' ')} (in ${cwd})\n${reason}`);
}

const git = (cwd, ...args) => mustRun('git', args, cwd);
const gitOk = (cwd, ...args) => tryRun('git', args, { cwd }).ok;
const say = (text) => console.log(text);

/**
 * Finds the project folder, also when the script runs inside a worktree.
 * @returns {{main: string, gitDir: string}} Project folder and its shared .git folder.
 */
function findProject() {
  const found = tryRun('git', ['rev-parse', '--path-format=absolute', '--git-common-dir']);
  if (!found.ok) throw new UserError('Hier ist kein Git-Repo. Starte das Skript im Projektordner.');
  const gitDir = path.resolve(found.out);
  return { main: path.dirname(gitDir), gitDir };
}

/** Checks a task id; it names a folder, a branch and a database. @param {string | undefined} task Id. @returns {string} Same id. */
function checkTask(task) {
  if (!task || !/^[a-z0-9][a-z0-9-]{0,50}$/.test(task) || [MAIN, 'master'].includes(task)) {
    throw new UserError(`Die Task-ID fehlt oder passt nicht (nur a-z, 0-9 und -, z. B. t01-eintraege).\n\n${USAGE}`);
  }
  return task;
}

/**
 * Path of the note with port and database: in the git folder of the worktree, so git status stays clean
 * and the note disappears with the worktree. @param {string} folder Worktree. @returns {string} JSON file.
 */
function notePath(folder) {
  return path.join(git(folder, 'rev-parse', '--path-format=absolute', '--git-dir'), 'workshop-worktree.json');
}

/** Reads the note; empty when there is none or it is broken. @param {string} folder Worktree. @returns {{port?: number, database?: string, databaseUrl?: string}} */
function readNote(folder) {
  const file = notePath(folder);
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return {};
  }
}

/** Tells whether nobody listens on a local port. @param {number} port Port. @returns {Promise<boolean>} True when free. */
function isFree(port) {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.once('error', () => resolve(false));
    server.listen(port, '127.0.0.1', () => server.close(() => resolve(true)));
  });
}

/**
 * Reserves a port. The reservation is a file made with "wx", so two runs at once never get the same port.
 * @param {string} gitDir Shared .git folder.
 * @param {string} folder Worktree that gets the port.
 * @returns {Promise<number>} The port.
 */
async function reservePort(gitDir, folder) {
  const dir = path.join(gitDir, 'workshop-ports');
  fs.mkdirSync(dir, { recursive: true });
  for (let port = FIRST_PORT; port <= LAST_PORT; port += 1) {
    const file = path.join(dir, String(port));
    // A worktree that was deleted by hand leaves its reservation behind. An empty file is being written right now.
    const owner = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
    if (owner === folder || (owner && !fs.existsSync(owner))) fs.rmSync(file, { force: true });
    if (fs.existsSync(file) || !(await isFree(port))) continue;
    try {
      fs.writeFileSync(file, folder, { flag: 'wx' });
      return port;
    } catch (error) {
      if (error.code !== 'EEXIST') throw error;
    }
  }
  throw new UserError(`Kein freier Port zwischen ${FIRST_PORT} und ${LAST_PORT}.`);
}

/**
 * Creates the worktree and its branch, or keeps an existing one.
 * @param {string} main Project folder.
 * @param {string} folder New worktree.
 * @param {string} task Task id, also the branch name.
 * @param {string | undefined} from Start of a new branch; default is the current main on GitHub.
 */
function addWorktree(main, folder, task, from) {
  if (fs.existsSync(folder)) {
    if (path.resolve(git(folder, 'rev-parse', '--show-toplevel')) !== fs.realpathSync.native(folder)) {
      throw new UserError(`${folder} gibt es schon, ist aber kein Worktree. Schau nach, was dort liegt.`);
    }
    say(`Worktree gibt es schon, frische ihn auf: ${folder}`);
    return;
  }
  git(main, 'worktree', 'prune');
  if (gitOk(main, 'show-ref', '--verify', '--quiet', `refs/heads/${task}`)) {
    git(main, 'worktree', 'add', folder, task);
    say(`Worktree mit dem vorhandenen Branch ${task}: ${folder}`);
    return;
  }
  const base = from ?? freshMain(main);
  const ahead = from ? '0' : tryRun('git', ['rev-list', '--count', `${base}..${MAIN}`], { cwd: main }).out;
  if (Number(ahead) > 0) say(`Hinweis: ${ahead} Commits auf ${MAIN} sind nicht auf GitHub und fehlen im neuen Worktree.`);
  // --no-track: with origin/main as upstream a later "git push" could go to main.
  git(main, 'worktree', 'add', '--no-track', '-b', task, folder, base);
  say(`Worktree mit neuem Branch ${task} ab ${base}: ${folder}`);
}

/** Fetches main. @param {string} main Project folder. @returns {string} origin/main, or the local main without a remote. */
function freshMain(main) {
  if (!gitOk(main, 'remote', 'get-url', 'origin')) return MAIN;
  if (!gitOk(main, 'fetch', '--quiet', 'origin', MAIN)) say('Hinweis: git fetch ging nicht. Ich nehme den letzten bekannten Stand.');
  return gitOk(main, 'rev-parse', '--verify', '--quiet', `origin/${MAIN}`) ? `origin/${MAIN}` : MAIN;
}

/**
 * Installs what the lockfiles of one folder name. A missing part is skipped, never guessed.
 * @param {string} main Project folder; its Python version is reused.
 * @param {string} folder Worktree.
 * @param {string} part Folder inside the project, e.g. "backend".
 */
function installPart(main, folder, part) {
  const dir = path.join(folder, part);
  const has = (file) => fs.existsSync(path.join(dir, file));
  if (has('package-lock.json')) {
    say(`${part}: npm ci`);
    mustRun('npm', ['ci', '--no-audit', '--no-fund'], dir);
  } else if (has('package.json')) {
    say(`${part}: kein package-lock.json, nichts installiert. Ein anderes Lockfile installierst du selbst.`);
  }
  if (has('node_modules/@playwright/test')) {
    say(`${part}: Chromium für Playwright (lädt nur, wenn die Version fehlt)`);
    mustRun('npx', ['--no-install', 'playwright', 'install', 'chromium'], dir);
  }
  if (has('uv.lock')) {
    say(`${part}: uv sync --frozen`);
    mustRun('uv', ['sync', '--frozen'], dir, UV_ENV);
  } else if (has('requirements.txt')) {
    installPython(path.join(main, part), dir, part);
  }
}

/**
 * Creates .venv and installs the pinned requirements files.
 * @param {string} mainDir The same part in the project folder; its .venv names the Python version.
 * @param {string} dir The part in the worktree.
 * @param {string} part Name for the output.
 */
function installPython(mainDir, dir, part) {
  const bin = isWindows ? 'Scripts/python.exe' : 'bin/python';
  const python = path.join(dir, '.venv', bin);
  const mainPython = path.join(mainDir, '.venv', bin);
  const known = fs.existsSync(mainPython) ? mainPython : undefined;
  const files = ['requirements.txt', 'requirements-dev.txt'].filter((file) => fs.existsSync(path.join(dir, file)));
  const args = files.flatMap((file) => ['-r', file]);
  say(`${part}: .venv aus ${files.join(' und ')}`);
  if (tryRun('uv', ['--version']).ok) {
    if (!fs.existsSync(python)) mustRun('uv', ['venv', ...(known ? ['--python', known] : []), '.venv'], dir, UV_ENV);
    mustRun('uv', ['pip', 'install', '--python', python, ...args], dir, UV_ENV);
    return;
  }
  // Ask for pip, not only for the file: a failed first run leaves a .venv without pip.
  const hasPip = fs.existsSync(python) && tryRun(python, ['-m', 'pip', '--version']).ok;
  if (!hasPip) mustRun(known ?? (isWindows ? 'python' : 'python3'), ['-m', 'venv', '--clear', '.venv'], dir);
  mustRun(python, ['-m', 'pip', 'install', '--quiet', '--disable-pip-version-check', ...args], dir);
}

/** Name of the local Postgres container (AGENTS.md, "Lokale Befehle"). @param {string} main Project folder. @returns {string} e.g. "mein-projekt-pg". */
function containerName(main) {
  return `${path.basename(main).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-pg`;
}

/**
 * Creates an own test database when the local Postgres container runs.
 * @param {string} main Project folder.
 * @param {string} folder Worktree.
 * @param {string} task Task id.
 * @returns {{database?: string, databaseUrl?: string}} Name and address; empty without a database.
 */
function createDatabase(main, folder, task) {
  const container = containerName(main);
  const port = tryRun('docker', ['port', container, '5432/tcp']).out.match(/:(\d+)\s*$/m)?.[1];
  if (!port) {
    const blueprint = path.join(folder, 'render.yaml');
    const wanted = fs.existsSync(blueprint) && /^databases:/m.test(fs.readFileSync(blueprint, 'utf8'));
    if (wanted) say(`Keine Test-Datenbank: Der Container ${container} läuft nicht. Starte ihn (AGENTS.md, „Lokale Befehle“) und ruf create noch einmal auf.`);
    return {};
  }
  const database = `wt_${task.replaceAll('-', '_')}`;
  const psql = ['exec', container, 'psql', '-U', 'postgres', '-tAc', `SELECT 1 FROM pg_database WHERE datname = '${database}'`];
  if (mustRun('docker', psql, main) !== '1') mustRun('docker', ['exec', container, 'createdb', '-U', 'postgres', database], main);
  // Local test credentials, not a secret: the container listens only for tests.
  return { database, databaseUrl: `postgresql://postgres:postgres@localhost:${port}/${database}` };
}

/**
 * Command "create": worktree, branch, installs, port and test database. A second run only refreshes.
 * @param {string | undefined} name Task id.
 * @param {string | undefined} from Start of a new branch.
 */
async function create(name, from) {
  const task = checkTask(name);
  const { main, gitDir } = findProject();
  const folder = path.join(main, '.worktrees', task);
  addWorktree(main, folder, task, from);
  const note = readNote(folder);
  note.port ??= await reservePort(gitDir, folder);
  fs.writeFileSync(notePath(folder), JSON.stringify(note));
  for (const part of ['.', 'backend', 'frontend', 'e2e']) installPart(main, folder, part);
  Object.assign(note, createDatabase(main, folder, task));
  fs.writeFileSync(notePath(folder), JSON.stringify(note));
  say(`\nFertig.\n  Ordner: ${folder}\n  Branch: ${git(folder, 'branch', '--show-current')}\n  E2E_PORT: ${note.port}`);
  say(`  Test-Datenbank: ${note.database ?? 'keine'}\nTests dort so starten: node scripts/worktree.mjs run -- <befehl>`);
}

/**
 * Command "run": starts a command in the current folder with the port and database of this worktree.
 * @param {string[]} command Program and arguments.
 * @returns {number} Exit code of the command.
 */
function runInside(command) {
  if (command.length === 0) throw new UserError(USAGE);
  findProject();
  const { port, databaseUrl } = readNote(process.cwd());
  if (!port && !process.env.E2E_PORT) console.error('Hinweis: Das ist kein Worktree von diesem Skript. Der Befehl läuft ohne eigenen Port.');
  if (port && !databaseUrl && process.env.DATABASE_URL) console.error('Hinweis: DATABASE_URL kommt aus deiner Shell, nicht aus diesem Worktree.');
  const env = { ...process.env, ...(port && { E2E_PORT: String(port) }), ...(databaseUrl && { DATABASE_URL: databaseUrl }) };
  const result = tryRun(command[0], command.slice(1), { env, stdio: 'inherit' });
  if (result.missing) throw new UserError(`${command[0]} ist nicht installiert.`);
  return result.status ?? 1;
}

/**
 * Tells whether a commit is safe on main: directly, or as the head of a merged PR (squash merges make new commits).
 * @param {string} main Project folder.
 * @param {string} base Ref of main.
 * @param {string} branch Branch of the PR.
 * @param {string} commit Commit to check.
 * @returns {boolean} True when nothing gets lost.
 */
function isMerged(main, base, branch, commit) {
  if (gitOk(main, 'merge-base', '--is-ancestor', commit, base)) return true;
  const args = ['pr', 'list', '--head', branch, '--base', MAIN, '--state', 'merged', '--json', 'headRefOid'];
  const prs = tryRun('gh', args, { cwd: main });
  return prs.ok && JSON.parse(prs.out || '[]').some((pr) => pr.headRefOid === commit);
}

/**
 * Lists what would be lost with a worktree and its branch.
 * @param {string} main Project folder.
 * @param {string} folder Worktree; may be gone already.
 * @param {string} task Branch name.
 * @returns {string[]} One sentence per problem.
 */
function findUnsafeWork(main, folder, task) {
  const problems = [];
  const commits = new Set();
  if (fs.existsSync(folder)) {
    if (git(folder, 'status', '--porcelain', '--untracked-files=all')) problems.push('Es gibt Änderungen ohne Commit.');
    // Ignored, so git status does not show it. Only the name is read.
    const envFiles = git(folder, 'ls-files', '-oi', '--exclude-standard', '--', ':(glob)**/.env*', ':(exclude,glob)**/node_modules/**');
    if (envFiles) problems.push(`Im Worktree liegt eine eigene Datei mit Secrets: ${envFiles.split('\n').join(', ')}`);
    commits.add(git(folder, 'rev-parse', 'HEAD'));
  }
  const tip = tryRun('git', ['rev-parse', '--verify', '--quiet', `refs/heads/${task}`], { cwd: main });
  if (tip.ok) commits.add(tip.out);
  const base = freshMain(main);
  const open = [...commits].filter((commit) => !isMerged(main, base, task, commit));
  if (open.length > 0) problems.push(`Commits sind nicht in ${base} und in keinem gemergten PR: ${open.map((c) => c.slice(0, 7)).join(', ')}`);
  return problems;
}

/**
 * Command "remove": deletes worktree, branch, port reservation and test database, but no unmerged work.
 * @param {string | undefined} name Task id.
 * @param {boolean} discard True with --discard-work: delete unmerged work, too.
 */
function remove(name, discard) {
  const task = checkTask(name);
  const { main, gitDir } = findProject();
  const folder = path.join(main, '.worktrees', task);
  const hasBranch = gitOk(main, 'show-ref', '--verify', '--quiet', `refs/heads/${task}`);
  if (!fs.existsSync(folder) && !hasBranch) throw new UserError(`Zu ${task} gibt es weder Worktree noch Branch.`);
  const problems = findUnsafeWork(main, folder, task);
  if (problems.length > 0 && !discard) {
    throw new UserError(`Nichts gelöscht, sonst geht Arbeit verloren:\n- ${problems.join('\n- ')}\nNur wenn die Person das will: --discard-work`);
  }
  process.chdir(main);
  if (fs.existsSync(folder)) {
    const { port, database } = readNote(folder);
    git(main, '-c', 'core.longpaths=true', 'worktree', 'remove', ...(discard ? ['--force'] : []), folder);
    if (port) fs.rmSync(path.join(gitDir, 'workshop-ports', String(port)), { force: true });
    if (database) dropDatabase(main, database);
  }
  git(main, 'worktree', 'prune');
  if (hasBranch) git(main, 'branch', '-D', task);
  say(`Entfernt: ${task}. Der Branch auf GitHub bleibt, wie er ist.`);
}

/** Drops a test database; a stopped container is only a hint. @param {string} main Project folder. @param {string} database Name. */
function dropDatabase(main, database) {
  const args = ['exec', containerName(main), 'dropdb', '-U', 'postgres', '--if-exists', '--force', database];
  if (!tryRun('docker', args).ok) say(`Hinweis: Die Test-Datenbank ${database} ließ sich nicht löschen (läuft der Container?).`);
}

/**
 * Reads one task id and the options of a command; anything else shows the usage.
 * @param {string[]} args Arguments after the command.
 * @param {import('node:util').ParseArgsConfig['options']} options Allowed options.
 * @returns {{task: string | undefined, values: Record<string, unknown>}} Task id and option values.
 */
function parse(args, options) {
  try {
    const { positionals, values } = parseArgs({ args, options, allowPositionals: true });
    if (positionals.length <= 1) return { task: positionals[0], values };
  } catch {
    // Unknown option or missing value: the usage below says more than the error of parseArgs.
  }
  throw new UserError(USAGE);
}

/** Starts the command. @param {string[]} argv Arguments after the script name. @returns {Promise<number>} Exit code. */
async function start([command, ...rest]) {
  if (command === 'run') return runInside(rest[0] === '--' ? rest.slice(1) : rest);
  const options = { create: { from: { type: 'string' } }, remove: { 'discard-work': { type: 'boolean' } } }[command];
  if (!options) throw new UserError(USAGE);
  const { task, values } = parse(rest, options);
  if (command === 'create') await create(task, values.from);
  else remove(task, Boolean(values['discard-work']));
  return 0;
}

try {
  process.exitCode = await start(process.argv.slice(2));
} catch (error) {
  if (!(error instanceof UserError)) throw error;
  console.error(error.message);
  process.exitCode = 1;
}
