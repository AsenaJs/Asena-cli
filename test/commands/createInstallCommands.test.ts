import { describe, expect, it } from 'bun:test';
import { installCommands, installManifest, installSelection } from '../../lib/commands/createInstallCommands';
import { FRAMEWORK_PACKAGES } from '../../lib/constants';

const defaults = { adapter: 'hono', logger: true } as const;

const ALL_OPTION_SETS = (['hono', 'ergenecore'] as const).flatMap((adapter) =>
  [true, false].map((logger) => ({ adapter, logger })),
);

// Package name of a `bun add` argument: `@scope/name@spec`, `name@spec` or a bare name.
const nameOf = (argument: string) => /^((?:@[^@/]+\/)?[^@]+)(?:@.*)?$/.exec(argument)?.[1] ?? argument;

// Real names, so that re-adding any ESLint or Prettier package cannot hide it.
const REMOVED_PACKAGES = [
  'eslint',
  '@eslint/js',
  '@typescript-eslint/parser',
  '@typescript-eslint/eslint-plugin',
  'typescript-eslint',
  'eslint-config-prettier',
  'eslint-plugin-prettier',
  'prettier',
];

describe('installCommands', () => {
  it('adds the framework packages and the adapter as direct dependencies', () => {
    const [core] = installCommands(defaults);

    expect(core.slice(0, 3)).toEqual(['bun', 'add', '@asenajs/asena']);
    for (const name of FRAMEWORK_PACKAGES) {
      expect(core).toContain(name);
    }
    expect(core).toContain('@asenajs/hono-adapter@latest');
    expect(core).toContain('zod@^4');
  });

  it('installs plain TypeScript 7 and @types/bun', () => {
    const [, devDependencies] = installCommands(defaults);

    expect(devDependencies).toEqual(['bun', 'add', '-D', '@types/bun', 'typescript@^7.0.2']);
  });

  for (const options of ALL_OPTION_SETS) {
    it(`installs no ESLint or Prettier packages for ${JSON.stringify(options)}`, () => {
      const names = installCommands(options).flatMap((command) => command.map(nameOf));

      for (const name of REMOVED_PACKAGES) {
        expect(names).not.toContain(name);
      }
    });
  }

  it('adds the logger package only when the logger is enabled', () => {
    expect(installCommands(defaults)[0]).toContain('@asenajs/asena-logger');
    expect(installCommands({ ...defaults, logger: false })[0]).not.toContain('@asenajs/asena-logger');
  });
});

describe('installManifest', () => {
  it('writes unpinned packages as latest and pinned ones with their version', () => {
    const { dependencies, devDependencies } = installManifest(installSelection(defaults));

    expect(dependencies['@asenajs/asena']).toBe('latest');
    expect(dependencies['reflect-metadata']).toBe('latest');
    expect(dependencies['@asenajs/hono-adapter']).toBe('latest');
    expect(dependencies.zod).toBe('^4');
    expect(devDependencies).toEqual({ '@types/bun': 'latest', typescript: '^7.0.2' });
  });

  for (const options of ALL_OPTION_SETS) {
    it(`lists the same packages as the default install path for ${JSON.stringify(options)}`, () => {
      const [dependencyArguments, devDependencyArguments] = installCommands(options);
      const manifest = installManifest(installSelection(options));

      expect(dependencyArguments.slice(2).map(nameOf).sort()).toEqual(Object.keys(manifest.dependencies).sort());
      expect(devDependencyArguments.slice(3).map(nameOf).sort()).toEqual(Object.keys(manifest.devDependencies).sort());
    });
  }
});
