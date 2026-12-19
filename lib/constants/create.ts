export const TSCONFIG = `{
  "compilerOptions": {
    // Enable latest features
    "lib": ["ESNext", "DOM"],
    "target": "ESNext",
    "module": "ESNext",
    "moduleDetection": "force",
    "jsx": "react-jsx",
    "allowJs": true,
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true,

    // Bundler mode
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "verbatimModuleSyntax": true,
    "noEmit": true,
    "types": ["bun"],

    // Best practices
    "strict": true,
    "skipLibCheck": true,
    "noFallthroughCasesInSwitch": true,

    // Some stricter flags
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noPropertyAccessFromIndexSignature": true
  }
}
`;

// Options at Bun's defaults are pinned too: bun fmt takes every option [fmt] leaves unset from a Prettier
// config in a parent directory, and only an explicit value overrides .editorconfig.
export const BUNFIG_FMT = `[fmt]
printWidth = 120
singleQuote = true
tabWidth = 2
useTabs = false
endOfLine = "lf"
semi = true
quoteProps = "as-needed"
jsxSingleQuote = false
trailingComma = "all"
bracketSpacing = true
bracketSameLine = false
arrowParens = "always"
proseWrap = "preserve"
htmlWhitespaceSensitivity = "css"
vueIndentScriptAndStyle = false
embeddedLanguageFormatting = "auto"
objectWrap = "preserve"
experimentalTernaries = false
experimentalOperatorPosition = "end"
singleAttributePerLine = false
requirePragma = false
insertPragma = false
checkIgnorePragma = false
insertFinalNewline = true
sortImports = false
jsdoc = false
sortTailwindcss = false
sortPackageJson = false
ignorePatterns = ["coverage/", "bun.lockb", "package-lock.json", "yarn.lock", "pnpm-lock.yaml", "*.md"]
`;

export const BUNFIG_LINT = `[lint]
ignorePatterns = ["/dist/", "/*.js", "/*.mjs", "/test/", "**/*.test.ts", "**/*.spec.ts", "*.md"]

[lint.rules]
"@typescript-eslint/no-unused-vars" = ["error", { "argsIgnorePattern" = "^_" }]
"@typescript-eslint/no-explicit-any" = "warn"
"@typescript-eslint/no-empty-interface" = "off"
"@typescript-eslint/no-require-imports" = "off"
"@typescript-eslint/no-unsafe-function-type" = "off"
"@typescript-eslint/no-redundant-type-constituents" = "off"
"@typescript-eslint/consistent-indexed-object-style" = "off"
"@typescript-eslint/consistent-generic-constructors" = "off"
"@typescript-eslint/require-await" = "off"
`;

export const TYPESCRIPT_DEV_DEPENDENCIES: Record<string, string> = { typescript: '^7.0.2' };

export const GITIGNORE = `# Dependencies
node_modules/

# Build output
dist/
out/

# Asena CLI
.asena/

# Environment files
.env
.env.local
.env.*.local

# Logs
logs/
*.log
npm-debug.log*

# OS files
.DS_Store
Thumbs.db

# IDE/Editor files
.idea/
.vscode/
*.swp
*.swo
`;
