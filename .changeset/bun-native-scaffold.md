---
'@asenajs/asena-cli': minor
---

Projects created by `asena create` now lint, format, and type check with Bun 1.5 instead of ESLint and Prettier.

- `bunfig.toml` receives a `[lint]` table (recommended rules matching Asena's patterns) alongside the pinned `[fmt]` table; existing `[lint]` tables are left untouched when merging into an existing `bunfig.toml`.
- Generated scripts use `bun lint --no-script`, `bun lint --no-script --fix`, `bun fmt --no-config`, `bun fmt --check --no-config`, and `bun check --no-script -p tsconfig.json`, plus `check` / `check:fix` when both lint and format are enabled.
- No ESLint or Prettier packages or config files are installed or written, and TypeScript 7 is always installed as `typescript` (`^7.0.2`).
- `--lint` / `--no-lint` control linting. `--eslint` / `--no-eslint` and `--prettier` / `--no-prettier` remain accepted as deprecated aliases that print a one-line deprecation warning and map to `--lint` / `--no-lint` and `--format` / `--no-format`. Conflicting pairs exit with an error.
- Interactive mode asks one confirmation question: `"Set up lint & format (bun)?"` (default yes).

Requires Bun 1.5.0 or later for `bun lint` and `bun check`.
