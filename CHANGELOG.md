# @asenajs/asena-cli

## 0.15.0

### Minor Changes

- 220ea72: Projects created by `asena create` now lint, format, and type check with Bun 1.5 instead of ESLint and Prettier.
  
  - `bunfig.toml` receives a `[lint]` table (recommended rules matching Asena's patterns) alongside the pinned `[fmt]` table; existing `[lint]` tables are left untouched when merging into an existing `bunfig.toml`.
  - Generated scripts use `bun lint --no-script`, `bun lint --no-script --fix`, `bun fmt --no-config`, `bun fmt --check --no-config`, and `bun check --no-script -p tsconfig.json`, plus `check` / `check:fix` when both lint and format are enabled.
  - No ESLint or Prettier packages or config files are installed or written, and TypeScript 7 is always installed as `typescript` (`^7.0.2`).
  - `--lint` / `--no-lint` control linting. `--eslint` / `--no-eslint` and `--prettier` / `--no-prettier` remain accepted as deprecated aliases that print a one-line deprecation warning and map to `--lint` / `--no-lint` and `--format` / `--no-format`. Conflicting pairs exit with an error.
  - Interactive mode asks one confirmation question: `"Set up lint & format (bun)?"` (default yes).
  
  Requires Bun 1.5.0 or later for `bun lint` and `bun check`.

## 0.14.0

### Minor Changes

- 80a5dfd: Projects created by `asena create` format with `bun fmt` instead of Prettier. With formatting enabled, the scaffold writes a `[fmt]` table to `bunfig.toml` and the scripts `format` (`bun fmt --no-config`) and `format:check` (`bun fmt --check --no-config`). A `bunfig.toml` that is already there keeps its other settings and is formatted with `bun fmt` once the table is added. When it already has a `[fmt]` table, `asena create` adds the keys that table does not set and keeps the values it does set: `format:check` follows those values, and `asena create` names the ones that differ from its own, because the generated files may then need one `bun run format`. It no longer installs `prettier` or writes `.prettierrc.js` and `.prettierignore`; `eslint-config-prettier` is still installed with ESLint. `bun fmt` needs Bun 1.4.4 or later. That applies to `asena create` itself as well when it formats a `bunfig.toml` that was already there; with an older Bun, use `--no-format` for such a directory.
  
  `asena create --format` / `--no-format` choose whether formatting is set up; it is set up by default, and the interactive question is "Set up formatting (bun fmt)?". `--prettier` / `--no-prettier` are deprecated aliases of `--format` / `--no-format`: they still work and print a warning. Passing `--format` together with `--no-prettier`, or `--no-format` with `--prettier`, is an error.

### Patch Changes

- db128b2: `asena create` exits with code 1 when it fails, for example when the target directory holds a `bunfig.toml` that is not valid TOML, so a script or CI step that runs it sees the failure. It still prints `Create failed:` with the error.
- 6e6f626: `asena generate` writes its `require` and `import type` lines as `const { Service } = require('@asenajs/asena/decorators');` and `import type { Context } from '...';` in a project whose `tsconfig.json` `module` is not an ES module kind, such as `CommonJS`, so the generated file passes `bun fmt --check`.
- f52a58c: `asena create` and `asena init` install the version of the CLI that is running instead of the one found on `PATH`. Neither command needs a global `asena` binary any more.
- 0cd064f: `asena create` projects now pass their own `lint`, `format:check`, `tsc` and `asena doctor` checks on TypeScript 7 with `strict: true`. The scaffold installs `@eslint/js` and `reflect-metadata`, adds a `typecheck` script, and writes the generated sources in Prettier's style. `asena generate controller` no longer imports names that the empty class does not use.
- 847c87e: The CLI's toolchain moves to TypeScript 7 (`@typescript/native`, with TypeScript 6 kept as `typescript` for ESLint). The `typescript` peer range now also accepts `^6.0.0` and `^7.0.0`. Emitted declarations are unchanged apart from quote style in three `.d.ts` files.

## 0.13.1

### Patch Changes

- d58dd1f: `@changesets/cli` is no longer installed with the CLI. It is release tooling of this repository and was listed under `dependencies` by mistake.

## 0.13.0

### Minor Changes

- c9639a7: Add `asena console`, which starts the app in development mode and opens a browser console for it. The app runs as a child process with the devtools agent from `@asenajs/asena/devtools` attached, so `asena console` needs `@asenajs/asena` 0.13.0 or newer and says so when the project's core is older. The console is served on `127.0.0.1` only, behind a random token in the opened URL, and the command does not start when `NODE_ENV=production`. It restarts the app when a file under `sourceFolder` changes. Options: `--port <port>` (default: a free port), `--no-open` and `--no-watch`.

  - **The agent:** it attaches when `AsenaServer.start()` finishes, and never in an app that sets `NODE_ENV=production` itself. When it has not reported after 10 seconds the console says so, in the terminal and in the browser, and shows only the app's output until it does.
  - **Several servers in one app:** every `AsenaServer` the app starts is in the same console. A picker in the sidebar, shown only when there is more than one, names each server by adapter and port (a headless one by its id) and chooses the one whose components, endpoints, schedules, events, transports, config and exception handlers are on screen. Run, emit and send actions and the endpoint tester's requests go to that server, each result says which server answered, and the request list can be narrowed to one server. A server that stops while the process runs on stays in the picker, marked as stopped, and takes no actions.
  - **Output in request records:** the agent's module is loaded before any module of the app, so a console wrapper the app installs (one that redacts secrets, for example) is on top of the capture, and a record holds what that wrapper prints.

- ad2e504: Add `asena generate exception-handler` (alias `eh`), which writes an `@ExceptionHandler` class to `src/exceptions/` for `@asenajs/asena` 0.13. Its one `@Catch()` catch-all logs the error and answers HTTP with a 500 JSON body; it returns `undefined` outside HTTP and for `HttpException`s (including validation errors), so the framework default and the adapter's own status responses still apply. The suffix is configurable as `suffixes.exceptionHandler` (default `ExceptionHandler`).

  `asena generate config` no longer emits an `onError` method: the generated `@Config` class is an empty `ConfigService` subclass, since `@Config.onError` is deprecated in `@asenajs/asena` 0.13 in favour of `@ExceptionHandler`.

  In a CommonJS project (no `tsconfig.json`, or a CommonJS `module`), generated files import type-only names with `import type { ... }` instead of putting `type X` inside `require(...)`, which did not parse.

### Patch Changes

- 126e907: `asena build` exits with a non-zero code when the build fails, so `asena build && ...`, CI steps and Docker builds stop instead of running a stale artifact.

## 0.12.0

### Minor Changes

- 1b0042c: Add three `asena doctor` checks for projects using `@asenajs/asena/auth` and `@asenajs/asena-auth`. They read the project's source files as text (skipping `node_modules`, `dist` and comments) and pass when they do not apply:

  - `auth-enforcement` fails when `Protected` or `Roles` is imported from `@asenajs/asena/auth` but neither `authComponents` nor `AuthGuard` is imported from `@asenajs/asena-auth`. Without the guard the markers are metadata only and those routes are served open.
  - `auth-better-auth-dep` fails when `@BetterAuth`, `BetterAuthService` or `BetterAuthController` from `@asenajs/asena-auth` is used but `better-auth` is not in `package.json` or not installed.
  - `auth-cookie` fails when the literal `cookie` options of an `@Auth` provider form a cookie browsers reject: a `__Host-` name with `domain`, a `path` other than `/`, or `secure: false`; a `__Secure-` name with `secure: false`; `sameSite: 'none'` with `secure: false`. Non-literal values are not evaluated.

## 0.11.2

### Patch Changes

- 35c73c5: Accept `splitting` in `buildOptions`. The build already passed it to `Bun.build`, but the config type rejected it.

## 0.11.1

### Patch Changes

- 931c3cd: Drop the unused `@asenajs/asena` dependency. The CLI never imports core, but the `^0.11.0` range installed a nested 0.11 copy into core 0.12 projects, which made `asena doctor` fail `duplicate-packages` (#35).

## 0.11.0

### Minor Changes

- 1ac0115: `asena build` no longer rewrites or executes the entry file. The build now generates a temporary wrapper entry (in the OS temp dir, outside your source folder) that imports every scanned component into `globalThis[Symbol.for('asena.buildComponents')]` before importing your entry, bundles that wrapper, and deletes the temporary files afterwards. This removes the old entry-formatting rules — exact call shape, no comments inside the options object, factory token appearing only once — and fixes the build executing the entry's module-level code at build time (#25).

  A hand-written `components:` array in the entry is now user-owned: it is left untouched and, when non-empty, wins over the build's component list. This requires `@asenajs/asena` >= 0.11.0 (the CLI now declares `^0.11.0`), which is the first version that reads the build component list from the global; on older cores such a bundle boots into the filesystem-scan fallback and dies in production with `No components or configuration found`. Component scanning now reports the export key of each class, dedupes classes re-exported through barrel files, skips leftover `*.asena.js` files from older CLI versions, and fails the build with the file name when a component file cannot be imported instead of silently dropping it. `Build.build()` returns the absolute output path (used by `asena dev start` instead of deriving it from the root file path), and `minify.identifiers` is forced to `false` when a config enables it, because component names are read at runtime and Bun's bundler does not preserve class names under identifier minification even with `keepNames: true`.

- 3c68263: Add `asena doctor`, a read-only diagnostic command that checks the current project for common static mistakes the other commands do not catch: missing decorator flags in `tsconfig.json`, a missing or broken `asena-config.ts` (including `minify.identifiers` enabled - Bun's bundler does not preserve class names under identifier minification even with `keepNames`, and component names are read at runtime), `hono`/`zod`/`@asenajs/asena`/`reflect-metadata` missing as direct dependencies, duplicate installed copies of `@asenajs/asena`/`hono`/`zod` that break `instanceof` and the `HttpException` brand, and installed `@asenajs/*` packages whose peer range for `@asenajs/asena` is not satisfied by the installed core version.

  Each check prints one line (`✓` or `✗` with a hint on failure); `--json` prints the result array instead. The command exits with code `1` when any check fails and `0` otherwise, so it can be used in CI. Checks never modify the project.

## 0.10.0

### Minor Changes

- `asena create` installs the adapters' peer dependencies, and the core dependency moves to `^0.10.0`

  Both adapters moved `hono` and `zod` into `peerDependencies` in their 3.0.0 release, because the
  types cross their public API - hono's `Context` and `HTTPException`, zod's `ZodType`, are all in
  the published `.d.ts`, so a project's `tsc` needs them installed even when its own code never
  imports either. `zod` is also what `asena generate validator` emits; before the adapters made it
  a peer, that import resolved only by hoisting out of their `dependencies`, which is to say by
  accident.

  A scaffolded project now gets them declared outright. `zod` is pinned to `^4` rather than
  `latest`: the adapters' peer range is `^4.3.6`, so the day zod 5 ships, `latest` would resolve a
  version their peer range cannot satisfy - and an unsatisfiable peer range is exactly what makes a
  resolver nest a second copy. `hono` takes `latest`, because its peer range is deliberately
  uncapped.

  The version number skips 0.9.x. The CLI tracks `@asenajs/asena`'s version, and core released
  0.10.0.

## 0.8.0

### Minor Changes

- Scaffolded middleware compiles against 0.9.0, and the core dependency is no longer two minors stale

  `asena generate middleware` emitted `async handle(context)`, which stopped type-checking once the
  adapters tightened `MiddlewareService.handle` to mirror Asena's `AsenaMiddlewareService` — the
  `next` parameter is part of the contract, and a synchronous guard returning `false` is a supported
  shape. The generated middleware now carries the full signature:

  ```typescript
  public async handle(context: Context, next: () => Promise<void>) {
    context.setValue('testValue', 'test');
    await next();
  }
  ```

  The `@asenajs/asena` dependency moves from `^0.7.1` to `^0.9.0`. The old range could not resolve
  0.9.0, so the CLI pulled a second, two-minors-old copy of the framework alongside the one the
  project actually uses. Component detection was never affected — `loadComponentConstants()`
  deliberately imports `ComponentConstants` from the _project's_ `node_modules` so the CLI compares
  the same `Symbol` instances the running application does — but the duplicate had no reason to be
  there.

  `asena create` is unaffected: it scaffolds every `@asenajs/*` dependency as `latest`.

## 0.7.1

### Patch Changes

- ### Features
  - **Include Option**: New `include` config property allows specifying files and directories to copy into the build output. Essential for `@FrontendController` HTML files whose import paths are static and break after bundling.
  - **HTML Build Plugin**: Bun build plugin that marks `.html` imports as external and collects path mappings during build for post-build rewriting.
  - **HTML Import Rewriting**: Post-build step that rewrites HTML import paths in bundled JavaScript files to point to correct relative locations.

  ### Fixes
  - **Entry Point**: Default production script now uses `dist/index.asena.js` instead of `dist/index.js`.

  ### Tests
  - Added comprehensive test suite for `copyIncludedAssets()`, `createHTMLPlugin()`, and `rewriteHTMLImports()` (622 lines).

## 0.7.0

### Minor Changes

- ### Import Path Migration
  - Migrate all generated import paths from `@asenajs/asena/server` and `@asenajs/asena/web` to the new `@asenajs/asena/decorators` and `@asenajs/asena/decorators/http` subpath exports
  - Service generate command now uses `@asenajs/asena/decorators` instead of `@asenajs/asena/server`

  ### Code Generation Quality
  - Replace tab indentation with 2-space indentation in all code generators (Controller, Middleware, Validator, WebSocket, ServerConfig)
  - Use single quotes consistently in generated code
  - Add proper spacing in class declarations and method signatures
  - Fix extra whitespace before `export class` in ControllerHandler

  ### Create Command Enhancements
  - Add `--skip-install` flag for monorepo/offline workflows — writes dependencies to package.json without running `bun install`
  - Add `.gitignore` generation with sensible defaults (node_modules, dist, .env, IDE files)
  - Use current folder name as project name when creating in current directory (instead of hardcoded "myApp")
  - Add `dev` and `dev:hot` scripts to generated package.json

  ### Config Schema & IDE Support
  - Add JSON Schema for `.asena/config.json` — enables autocomplete and validation in IDEs
  - Write `config.schema.json` alongside config file with `$schema` reference
  - Add `$schema` field to AdapterConfig type

  ### Test Fixture Fix
  - Update fixture `@asenajs/asena` dependency from `^0.4.0` to `^0.7.0`
  - Install fixture dependencies so integration tests pass

  ### New Tests
  - ControllerHandler: indentation, spacing, path handling
  - MiddlewareHandler: structure, indentation, spacing
  - ValidatorHandler: structure, schema generation

  ### Dependency Updates
  - `@asenajs/asena` `^0.6.0` → `^0.7.0`
  - `eslint` `^9.39.0` → `^9.39.4`
  - `prettier` `^3.6.2` → `^3.8.1`
  - `typescript-eslint` `^8.46.2` → `^8.58.0`
  - `inquirer` `^12.10.0` → `^12.11.1`

## 0.6.0

### Minor Changes

- Add validator generation support
  - New `asena generate validator` command to create validation schemas
  - ValidatorHandler for generating validator boilerplate code
  - Adapter-specific validator imports and configurations
  - Enhanced Create command with validator setup options

### Patch Changes

- Fix test suite compatibility with CommonJS module system
  - Updated ImportHandler test to expect correct require format for scoped packages (removed incorrect './@' prefix)
  - Updated Create command test to reflect CommonJS default behavior (no 'type: "module"' field in package.json)

## 0.5.1

### Patch Changes

- fix(eslint): migrate to ESLint v9 with flat config
  - Upgraded from ESLint v8 to v9 with modern flat config format
  - Replaced deprecated alloy config with official typescript-eslint recommended rules
  - Migrated from `.eslintrc.js` to `eslint.config.cjs` (flat config)
  - Improved Prettier integration with `eslint-config-prettier`
  - Added `.prettierignore` for better file exclusion control
  - Removed unused ESLint plugins (alloy, import, n, promise)
  - Added proper TypeScript project service configuration
  - Configured sensible rule overrides for Asena framework patterns (decorators, metadata, etc.)

- feat(generate): add configurable suffix system for component generation

  Added a powerful suffix configuration system that allows developers to customize component naming conventions project-wide via `.asena/config.json`.

  **Features:**
  - **Global control**: Set `suffixes: true` for default suffixes or `false` for none
  - **Granular control**: Configure each component type independently (controller, service, middleware, config, websocket)
  - **Custom suffixes**: Use custom strings like `"Ctrl"`, `"Svc"`, or `"MW"`
  - **Mixed configuration**: Combine boolean and string values for maximum flexibility
  - **Backward compatible**: Undefined suffix settings default to standard behavior

## 0.5.0

### Minor Changes

- **Breaking Changes:**
  - AsenaConfig changed. Now it's offer partial of bun BuildOptions(because most of them not necessery for asena building system)

## 0.4.4

### Patch Changes

- 80b23fc: Add CLI arguments support for non-interactive mode

  Resolves #12 - Added command-line arguments to bypass interactive prompts in SSH/non-TTY environments. Users can now specify project name and options directly via CLI flags (--adapter, --logger, --eslint, --prettier).

## 0.4.3

### Patch Changes

- minor fixes abaout version logs and removed unnecesery logs

## 0.4.2

### Patch Changes

- Component not detecting bug fixed

## 0.4.1

### Patch Changes

- bun link cleared

## 0.4.0

### Minor Changes

- Update to align with Asena framework 0.4.0 release

  **New Features:**
  - Add adapter support (Hono, Ergenecore) for project initialization and builds
  - New adapter configuration system via `.asena/config.json`
  - Adapter-specific import handling and server configuration
  - WebSocket handler generation support

  **Improvements:**
  - Update dependencies to support Asena 0.4.0
  - Enhanced build system with adapter-aware code generation
  - All tests passing (154 tests with 81.88% line coverage)

## 0.3.4

### Patch Changes

- missing package added

## 0.3.3

### Patch Changes

- version bug fixed

## 0.3.0

### Minor Changes

- 7462369: windows operating system path bug fixed

## 0.2.0

### Minor Changes

- hono adapter system implemented
