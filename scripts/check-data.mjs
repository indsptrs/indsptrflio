/**
 * check-data.mjs
 * Build-time data and content integrity check (ARCHITECTURE.md Section 04).
 * Prints warnings in development; fails when run with --strict.
 */
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const isStrict = process.argv.includes('--strict');
const errors = [];
const warnings = [];

const FEATURED_COUNT = 4;
const MAX_CATEGORIES = 3;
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

    if (!Array.isArray(project.categories) || project.categories.length === 0) {
      warnings.push(`${name}: missing categories.`);
    } else {
      if (project.categories.length > MAX_CATEGORIES) errors.push(`${name}: more than ${MAX_CATEGORIES} categories.`);
      project.categories.forEach((category) => {
        if (!PROJECT_CATEGORIES.includes(category)) errors.push(`${name}: unknown category "${category}".`);
      });
    }

    ['summary', 'result', 'year', 'platform', 'cover', 'og'].forEach((field) => {
      if (!project[field]) warnings.push(`${name}: missing ${field}.`);
    });
    ['tools', 'chapters'].forEach((field) => {
      if (!Array.isArray(project[field]) || project[field].length === 0) warnings.push(`${name}: missing ${field}.`);
    });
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

if (warnings.length > 0) {
  if (isStrict) {
    console.error(`Data check failed in strict mode with ${warnings.length} warning(s):`);
    warnings.forEach((message) => console.error(` - ${message}`));
    process.exit(1);
  }
  console.warn(`Data check warnings (${warnings.length}):`);
  warnings.forEach((message) => console.warn(` - ${message}`));
}

console.log(`Data check passed${isStrict ? ' (strict mode)' : ''}.`);
