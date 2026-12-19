import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { mkdtemp, rm } from 'fs/promises';
import { tmpdir } from 'os';
import { join } from 'path';
import stripJsonComments from 'strip-json-comments';
import { FRAMEWORK_PACKAGES, TSCONFIG } from '../../lib/constants';
import { Create } from '../../lib/commands/Create';
import { getAdapterInstallPackages } from '../../lib/helpers';

describe('Create command CLI arguments', () => {
  it('should have correct command description', () => {
    const create = new Create();
    const command = create.command();

    expect(command).toBeDefined();

    expect(command.description()).toContain('Creates an Asena project');
  });

  it('should accept project-name argument', () => {
    const create = new Create();
    const command = create.command();

    const args = command.registeredArguments;

    expect(args).toBeDefined();

    expect(args.length).toBeGreaterThan(0);

    const projectNameArg = args.find((arg) => arg.name() === 'project-name');

    expect(projectNameArg).toBeDefined();

    expect(projectNameArg?.required).toBe(false); // Optional argument
  });

  it('should have adapter option', () => {
    const create = new Create();
    const command = create.command();

    const options = command.options;

    const adapterOption = options.find((opt) => opt.long === '--adapter');

    expect(adapterOption).toBeDefined();

    expect(adapterOption?.description).toContain('Adapter to use');
  });

  it('should have logger options', () => {
    const create = new Create();
    const command = create.command();

    const options = command.options;

    const loggerOption = options.find((opt) => opt.long === '--logger');
    const noLoggerOption = options.find((opt) => opt.long === '--no-logger');

    expect(loggerOption).toBeDefined();

    expect(noLoggerOption).toBeDefined();
  });

  it('should have lint options and keep the eslint options as deprecated aliases', () => {
    const create = new Create();
    const command = create.command();

    const options = command.options;

    expect(options.find((opt) => opt.long === '--lint')?.description).toContain('bun lint');
    expect(options.find((opt) => opt.long === '--no-lint')).toBeDefined();
    expect(options.find((opt) => opt.long === '--eslint')?.description).toBe('Deprecated, use --lint');
    expect(options.find((opt) => opt.long === '--no-eslint')?.description).toBe('Deprecated, use --no-lint');
  });

  it('should have format options and keep the prettier options as deprecated aliases', () => {
    const create = new Create();
    const command = create.command();

    const options = command.options;

    expect(options.find((opt) => opt.long === '--format')?.description).toContain('bun fmt');
    expect(options.find((opt) => opt.long === '--no-format')).toBeDefined();
    expect(options.find((opt) => opt.long === '--prettier')?.description).toBe('Deprecated, use --format');
    expect(options.find((opt) => opt.long === '--no-prettier')?.description).toBe('Deprecated, use --no-format');
  });

  it('should have skip-install option', () => {
    const create = new Create();
    const command = create.command();

    const options = command.options;

    const skipInstallOption = options.find((opt) => opt.long === '--skip-install');

    expect(skipInstallOption).toBeDefined();

    expect(skipInstallOption?.description).toContain('Skip dependency installation');
  });

  it('should parse all required options correctly', () => {
    const create = new Create();
    const command = create.command();

    const expectedOptions = [
      '--adapter',
      '--logger',
      '--no-logger',
      '--lint',
      '--no-lint',
      '--eslint',
      '--no-eslint',
      '--format',
      '--no-format',
      '--prettier',
      '--no-prettier',
      '--skip-install',
    ];

    const commandOptions = command.options.map((opt) => opt.long);

    for (const expectedOpt of expectedOptions) {
      expect(commandOptions).toContain(expectedOpt);
    }
  });
});

describe('Create command package.json generation', () => {
  let tempDir: string;

  beforeEach(async () => {
    // Create a temporary directory for each test
    tempDir = await mkdtemp(join(tmpdir(), 'asena-test-'));
  });

  afterEach(async () => {
    // Clean up after each test
    if (tempDir) {
      await rm(tempDir, { recursive: true, force: true });
    }
  });

  it('should create package.json with basic scripts', async () => {
    const create = new Create();
    const projectPath = tempDir;

    // Call the private method using type assertion
    await (create as any).createPackageJson(projectPath);

    // Read and parse the generated package.json
    const packageJsonPath = join(projectPath, 'package.json');
    const packageJsonContent = await Bun.file(packageJsonPath).text();
    const packageJson = JSON.parse(packageJsonContent);

    // Verify basic scripts exist
    expect(packageJson.scripts).toBeDefined();
    expect(packageJson.scripts.start).toBe('bun src/index.ts');
    expect(packageJson.scripts.build).toBe('asena build');
    expect(packageJson.scripts['start:prod']).toBe('bun run dist/index.asena.js');
  });

  it('should include bun lint scripts when lint is enabled', async () => {
    const create = new Create();
    const projectPath = tempDir;

    // Set preference to include lint
    (create as any).preference = {
      projectName: 'TestProject',
      adapter: 'hono',
      logger: false,
      lint: true,
      format: false,
    };

    await (create as any).createPackageJson(projectPath);

    const packageJsonPath = join(projectPath, 'package.json');
    const packageJsonContent = await Bun.file(packageJsonPath).text();
    const packageJson = JSON.parse(packageJsonContent);

    // Verify bun lint scripts exist with --no-script
    expect(packageJson.scripts.lint).toBe('bun lint --no-script');
    expect(packageJson.scripts['lint:fix']).toBe('bun lint --no-script --fix');
  });

  it('should include bun fmt scripts when formatting is enabled', async () => {
    const create = new Create();
    const projectPath = tempDir;

    (create as any).preference = {
      projectName: 'TestProject',
      adapter: 'hono',
      logger: false,
      lint: false,
      format: true,
    };

    await (create as any).createPackageJson(projectPath);

    const packageJsonPath = join(projectPath, 'package.json');
    const packageJsonContent = await Bun.file(packageJsonPath).text();
    const packageJson = JSON.parse(packageJsonContent);

    expect(packageJson.scripts.format).toBe('bun fmt --no-config');
    expect(packageJson.scripts['format:check']).toBe('bun fmt --check --no-config');
    // A script named fmt would shadow the built-in `bun fmt`.
    expect(packageJson.scripts.fmt).toBeUndefined();
  });

  it('should include combined check scripts when both lint and formatting are enabled', async () => {
    const create = new Create();
    const projectPath = tempDir;

    (create as any).preference = {
      projectName: 'TestProject',
      adapter: 'hono',
      logger: false,
      lint: true,
      format: true,
    };

    await (create as any).createPackageJson(projectPath);

    const packageJsonPath = join(projectPath, 'package.json');
    const packageJsonContent = await Bun.file(packageJsonPath).text();
    const packageJson = JSON.parse(packageJsonContent);

    // Verify all scripts exist
    expect(packageJson.scripts.lint).toBe('bun lint --no-script');
    expect(packageJson.scripts['lint:fix']).toBe('bun lint --no-script --fix');
    expect(packageJson.scripts.format).toBe('bun fmt --no-config');
    expect(packageJson.scripts['format:check']).toBe('bun fmt --check --no-config');
    expect(packageJson.scripts.check).toBe('bun run lint && bun run format:check');
    expect(packageJson.scripts['check:fix']).toBe('bun run lint:fix && bun run format');
  });

  it('should not include lint/format scripts when disabled', async () => {
    const create = new Create();
    const projectPath = tempDir;

    // Set preference to exclude both lint and formatting
    (create as any).preference = {
      projectName: 'TestProject',
      adapter: 'hono',
      logger: false,
      lint: false,
      format: false,
    };

    await (create as any).createPackageJson(projectPath);

    const packageJsonPath = join(projectPath, 'package.json');
    const packageJsonContent = await Bun.file(packageJsonPath).text();
    const packageJson = JSON.parse(packageJsonContent);

    // Verify lint/format scripts do NOT exist
    expect(packageJson.scripts.lint).toBeUndefined();
    expect(packageJson.scripts['lint:fix']).toBeUndefined();
    expect(packageJson.scripts.format).toBeUndefined();
    expect(packageJson.scripts['format:check']).toBeUndefined();
    expect(packageJson.scripts.check).toBeUndefined();
    expect(packageJson.scripts['check:fix']).toBeUndefined();

    // But basic scripts should still exist
    expect(packageJson.scripts.start).toBe('bun src/index.ts');
    expect(packageJson.scripts.build).toBe('asena build');
    expect(packageJson.scripts['start:prod']).toBe('bun run dist/index.asena.js');
  });

  it('should not include type field in package.json (CommonJS by default)', async () => {
    const create = new Create();
    const projectPath = tempDir;

    await (create as any).createPackageJson(projectPath);

    const packageJsonPath = join(projectPath, 'package.json');
    const packageJsonContent = await Bun.file(packageJsonPath).text();
    const packageJson = JSON.parse(packageJsonContent);

    // Without type field, package.json defaults to CommonJS
    expect(packageJson.type).toBeUndefined();
  });

  it('should set module field to src/index.ts', async () => {
    const create = new Create();
    const projectPath = tempDir;

    await (create as any).createPackageJson(projectPath);

    const packageJsonPath = join(projectPath, 'package.json');
    const packageJsonContent = await Bun.file(packageJsonPath).text();
    const packageJson = JSON.parse(packageJsonContent);

    expect(packageJson.module).toBe('src/index.ts');
  });

  it('should include dependencies in package.json when skipInstall is true', async () => {
    const create = new Create();
    const projectPath = tempDir;

    (create as any).preference = {
      projectName: 'TestProject',
      adapter: 'hono',
      logger: true,
      lint: true,
      format: true,
    };

    await (create as any).createPackageJson(projectPath, true);

    const packageJsonPath = join(projectPath, 'package.json');
    const packageJsonContent = await Bun.file(packageJsonPath).text();
    const packageJson = JSON.parse(packageJsonContent);

    // Should have dependencies
    expect(packageJson.dependencies).toBeDefined();
    expect(packageJson.dependencies['@asenajs/asena']).toBe('latest');
    expect(packageJson.dependencies['@asenajs/hono-adapter']).toBe('latest');
    expect(packageJson.dependencies['@asenajs/asena-logger']).toBe('latest');

    // The adapter's peers. They must be written out rather than left to the package manager's
    // auto-install: an undeclared peer survives only until the next clean install, and
    // `asena generate validator` emits `import { z } from 'zod'` into this project.
    expect(packageJson.dependencies['hono']).toBe('latest');
    expect(packageJson.dependencies['zod']).toBe('^4');

    // asena doctor requires them as direct dependencies.
    for (const pkg of FRAMEWORK_PACKAGES) {
      expect(packageJson.dependencies[pkg]).toBe('latest');
    }

    // Should have devDependencies without any ESLint or Prettier packages
    expect(packageJson.devDependencies).toBeDefined();
    expect(packageJson.devDependencies['@types/bun']).toBe('latest');
    expect(packageJson.devDependencies['typescript']).toBe('^7.0.2');
    expect(packageJson.devDependencies['@typescript/native']).toBeUndefined();
    expect(packageJson.devDependencies['@asenajs/asena-cli']).toBe('latest');
    expect(packageJson.devDependencies['eslint']).toBeUndefined();
    expect(packageJson.devDependencies['eslint-config-prettier']).toBeUndefined();
    expect(packageJson.devDependencies['prettier']).toBeUndefined();
  });

  it('should not include dependencies when skipInstall is false', async () => {
    const create = new Create();
    const projectPath = tempDir;

    await (create as any).createPackageJson(projectPath, false);

    const packageJsonPath = join(projectPath, 'package.json');
    const packageJsonContent = await Bun.file(packageJsonPath).text();
    const packageJson = JSON.parse(packageJsonContent);

    expect(packageJson.dependencies).toBeUndefined();
    expect(packageJson.devDependencies).toBeUndefined();
  });

  it('should include ergenecore adapter when skipInstall is true with ergenecore', async () => {
    const create = new Create();
    const projectPath = tempDir;

    (create as any).preference = {
      projectName: 'TestProject',
      adapter: 'ergenecore',
      logger: false,
      lint: false,
      format: false,
    };

    await (create as any).createPackageJson(projectPath, true);

    const packageJsonPath = join(projectPath, 'package.json');
    const packageJsonContent = await Bun.file(packageJsonPath).text();
    const packageJson = JSON.parse(packageJsonContent);

    expect(packageJson.dependencies['@asenajs/ergenecore']).toBe('latest');
    expect(packageJson.dependencies['@asenajs/asena-logger']).toBeUndefined();

    // Ergenecore peers zod but not hono. Asserting hono's *absence* is what catches the
    // copy-paste error of giving both adapters the same peer list.
    expect(packageJson.dependencies['zod']).toBe('^4');
    expect(packageJson.dependencies['hono']).toBeUndefined();
  });

  // `installPreRequests` shells out to `bun add`, so it is not exercised by these tests - which
  // means nothing would catch the two install paths drifting apart. This pins them to the same
  // source of truth: whatever the skip-install path writes must be what the other path installs.
  it('writes exactly the package set the bun add path installs, for both adapters', async () => {
    for (const adapter of ['hono', 'ergenecore'] as const) {
      const create = new Create();

      (create as any).preference = {
        projectName: 'TestProject',
        adapter,
        logger: false,
        lint: false,
        format: false,
      };

      await (create as any).createPackageJson(tempDir, true);

      const packageJson = JSON.parse(await Bun.file(join(tempDir, 'package.json')).text());
      const written = Object.keys(packageJson.dependencies);

      expect(written.sort()).toEqual(
        [...FRAMEWORK_PACKAGES, ...Object.keys(getAdapterInstallPackages(adapter))].sort(),
      );
    }
  });

  it('writes a strict tsconfig with the bun types, since TypeScript 7 defaults types to none', () => {
    const compilerOptions = JSON.parse(stripJsonComments(TSCONFIG)).compilerOptions;

    expect(compilerOptions.strict).toBe(true);
    expect(compilerOptions.strictNullChecks).toBeUndefined();
    expect(compilerOptions.types).toEqual(['bun']);
  });

  it('adds a bun check typecheck script to every scaffold', async () => {
    const create = new Create();

    (create as any).preference = {
      projectName: 'TestProject',
      adapter: 'hono',
      logger: false,
      lint: false,
      format: false,
    };

    await (create as any).createPackageJson(tempDir, true);

    const packageJson = JSON.parse(await Bun.file(join(tempDir, 'package.json')).text());

    expect(packageJson.scripts.typecheck).toBe('bun check --no-script -p tsconfig.json');
  });

  it('installs plain TypeScript 7 whether lint is enabled or disabled', async () => {
    const create = new Create();
    const base = { projectName: 'TestProject', adapter: 'hono', logger: false, format: false } as const;

    for (const lint of [false, true]) {
      (create as any).preference = { ...base, lint };
      await (create as any).createPackageJson(tempDir, true);

      const devDependencies = JSON.parse(await Bun.file(join(tempDir, 'package.json')).text()).devDependencies;

      expect(devDependencies['typescript']).toBe('^7.0.2');
      expect(devDependencies['@typescript/native']).toBeUndefined();
    }
  });
});
