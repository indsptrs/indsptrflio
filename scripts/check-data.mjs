/**
 * check-data.mjs
 * Build-time data and content integrity check (ARCHITECTURE.md Section 04).
 * Prints a missing-field table per project as warnings in development; fails when run with --strict.
 */
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const isStrict = process.argv.includes('--strict');
const errors = [];
const warnings = [];
const missingTable = [];

const FEATURED_COUNT = 4;
const MAX_CATEGORIES = 3;
const MAX_METRICS = 3;
const PROJECT_TYPES = ['project', 'case-study', 'exploration'];
const FORBIDDEN_WORDS = /\b(tbd|lorem|placeholder|todo)\b/i;

const load = async (path) => import(pathToFileURL(resolve(path)).href);

function collectStrings(value, path, found = []) {
  if (typeof value === 'string') found.push([path, value]);
  else if (Array.isArray(value)) value.forEach((item, index) => collectStrings(item, `${path}[${index}]`, found));
  else if (value && typeof value === 'object') {
    Object.entries(value).forEach(([key, item]) => collectStrings(item, `${path}.${key}`, found));
  }
  return found;
}

function checkForbiddenWords(label, data) {
  collectStrings(data, label).forEach(([path, text]) => {
    if (FORBIDDEN_WORDS.test(text)) errors.push(`${path} contains a forbidden word (TBD, lorem, placeholder, TODO).`);
  });
}

function checkProjects({ projects, PROJECT_CATEGORIES }) {
  const seenSlugs = new Set();
  projects.forEach((project, index) => {
    const name = project.slug || `projects[${index}]`;
    if (!project.slug) errors.push(`${name}: missing slug.`);
    else if (seenSlugs.has(project.slug)) errors.push(`${name}: duplicate slug.`);
    seenSlugs.add(project.slug);

    if (!project.shortName) errors.push(`${name}: missing shortName.`);
    if (!project.type) errors.push(`${name}: missing type.`);
    else if (!PROJECT_TYPES.includes(project.type)) errors.push(`${name}: type must be one of ${PROJECT_TYPES.join(', ')}.`);

    if (Array.isArray(project.categories)) {
      if (project.categories.length > MAX_CATEGORIES) errors.push(`${name}: more than ${MAX_CATEGORIES} categories.`);
      project.categories.forEach((category) => {
        if (!PROJECT_CATEGORIES.includes(category)) errors.push(`${name}: unknown category "${category}".`);
      });
    }

    if (Array.isArray(project.results?.metrics) && project.results.metrics.length > MAX_METRICS) {
      errors.push(`${name}: results.metrics has more than ${MAX_METRICS} items.`);
    }

    const checks = [
      ['summary', Boolean(project.summary)],
      ['year', Boolean(project.year)],
      ['timeline', Boolean(project.timeline || project.duration)],
      ['services', (Array.isArray(project.services) && project.services.length > 0) || (Array.isArray(project.categories) && project.categories.length > 0)],
      ['liveUrl', Boolean(project.liveUrl)],
      ['hero', Boolean(project.hero?.src || project.cover)],
      ['brand', Boolean(project.brand?.logo || project.brand?.colors?.length || project.brand?.fonts?.length)],
      ['challenge', Boolean(project.challenge?.headline || project.challenge?.text)],
      ['solution', Boolean(project.solution?.headline || project.solution?.text)],
      ['resultImage', Boolean(project.resultImage)],
      ['results', Boolean(project.results?.headline || project.results?.text || project.results?.metrics?.length)],
    ];

    const missing = checks.filter(([, present]) => !present).map(([field]) => field);
    if (missing.length > 0) {
      missingTable.push({ project: name, missing: missing.join(', ') });
      warnings.push(`${name}: missing ${missing.join(', ')}.`);
    }
  });

  const featuredCount = projects.filter((project) => project.featured).length;
  if (featuredCount !== FEATURED_COUNT) errors.push(`Featured projects: expected ${FEATURED_COUNT}, found ${featuredCount}.`);
  checkForbiddenWords('projects', projects);
}

function checkExperience({ experience }) {
  experience.forEach((entry, index) => {
    ['organization', 'role', 'period'].forEach((field) => {
      if (!entry[field]) errors.push(`experience[${index}]: missing ${field}.`);
    });
    if (entry.url !== undefined && entry.url !== null && entry.url !== '') {
      if (typeof entry.url !== 'string' || !entry.url.startsWith('https://')) {
        errors.push(`experience[${index}]: url must use https://.`);
      }
    }
  });
  checkForbiddenWords('experience', experience);
}

function checkSite({ site }) {
  if (!Array.isArray(site.contactInterests) || site.contactInterests.length === 0) {
    errors.push('site.contactInterests: must be a non-empty array.');
  } else {
    site.contactInterests.forEach((item, index) => {
      if (typeof item !== 'string' || !item.trim()) errors.push(`site.contactInterests[${index}]: must be a non-empty string.`);
    });
  }
  checkForbiddenWords('site', site);
}

try {
  checkProjects(await load('src/data/projects.js'));
  checkExperience(await load('src/data/experience.js'));
  checkSite(await load('src/data/site.js'));
} catch (error) {
  errors.push(`Could not read data files: ${error.message}`);
}

if (errors.length > 0) {
  console.error(`Data check failed with ${errors.length} error(s):`);
  errors.forEach((message) => console.error(` - ${message}`));
  process.exit(1);
}

if (missingTable.length > 0) {
  console.warn(`Missing case-study fields (${missingTable.length} project(s)):`);
  const padWidth = Math.max(...missingTable.map((row) => row.project.length), 7);
  console.warn(`${'project'.padEnd(padWidth)} | missing`);
  console.warn(`${'-'.repeat(padWidth)}-+-${'-'.repeat(40)}`);
  missingTable.forEach((row) => console.warn(`${row.project.padEnd(padWidth)} | ${row.missing}`));
}

if (warnings.length > 0 && isStrict) {
  console.error(`Data check failed in strict mode with ${warnings.length} warning(s).`);
  process.exit(1);
}

console.log(`Data check passed${isStrict ? ' (strict mode)' : ''}.`);
