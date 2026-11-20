/**
 * check-data.mjs
 * Build-time data and content integrity check (ARCHITECTURE.md Section 04)
 * Prints warnings in development; fails when run with --strict.
 */

const isStrict = process.argv.includes('--strict');
const issues = [];
const warnings = [];

// Stub check for Task 1: Verify placeholder data / requirements when data files are populated
// Future tasks will read src/data/projects.js, src/data/experience.js, and src/data/site.js

if (issues.length > 0) {
  console.error(`\x1b[31mData check failed with ${issues.length} error(s):\x1b[0m`);
  issues.forEach((err) => console.error(` - ${err}`));
  process.exit(1);
}

if (warnings.length > 0) {
  if (isStrict) {
    console.error(`\x1b[31mData check failed in strict mode with ${warnings.length} warning(s):\x1b[0m`);
    warnings.forEach((warn) => console.error(` - ${warn}`));
    process.exit(1);
  } else {
    console.warn(`\x1b[33mData check warnings (${warnings.length}):\x1b[0m`);
    warnings.forEach((warn) => console.warn(` - ${warn}`));
  }
}

console.log(`\x1b[32m✔ Data check passed${isStrict ? ' (strict mode)' : ''}.\x1b[0m`);
process.exit(0);
