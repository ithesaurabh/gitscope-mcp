import fs from 'node:fs/promises';
import path from 'node:path';

import { hasFile } from './filesystem.js';

export interface TechnologyInfo {
  languages: string[];
  frameworks: string[];
  packageManagers: string[];
}

async function readJsonFile(filePath: string): Promise<Record<string, any> | null> {
  try {
    const content = await fs.readFile(filePath, 'utf-8');

    return JSON.parse(content);
  } catch {
    return null;
  }
}

async function detectNode(cwd: string, result: TechnologyInfo) {
  if (!(await hasFile(cwd, 'package.json'))) {
    return;
  }

  result.languages.push('JavaScript');

  const packageJson = await readJsonFile(path.join(cwd, 'package.json'));

  if (!packageJson) {
    return;
  }

  const dependencies = {
    ...(packageJson.dependencies ?? {}),
    ...(packageJson.devDependencies ?? {}),
  };

  if (dependencies.typescript || (await hasFile(cwd, 'tsconfig.json'))) {
    result.languages.push('TypeScript');
  }

  if (dependencies.express) {
    result.frameworks.push('Express');
  }

  if (
    dependencies.next ||
    (await hasFile(cwd, 'next.config.js')) ||
    (await hasFile(cwd, 'next.config.mjs')) ||
    (await hasFile(cwd, 'next.config.ts'))
  ) {
    result.frameworks.push('Next.js');
  }

  if (dependencies.react) {
    result.frameworks.push('React');
  }

  if (dependencies.vue) {
    result.frameworks.push('Vue');
  }

  if (dependencies['@nestjs/core']) {
    result.frameworks.push('NestJS');
  }

  if (await hasFile(cwd, 'package-lock.json')) {
    result.packageManagers.push('npm');
  }

  if (await hasFile(cwd, 'yarn.lock')) {
    result.packageManagers.push('Yarn');
  }

  if (await hasFile(cwd, 'pnpm-lock.yaml')) {
    result.packageManagers.push('pnpm');
  }

  if ((await hasFile(cwd, 'bun.lockb')) || (await hasFile(cwd, 'bun.lock'))) {
    result.packageManagers.push('Bun');
  }
}

async function detectPHP(cwd: string, result: TechnologyInfo) {
  if (!(await hasFile(cwd, 'composer.json'))) {
    return;
  }

  result.languages.push('PHP');
  result.packageManagers.push('Composer');

  const composerJson = await readJsonFile(path.join(cwd, 'composer.json'));

  if (!composerJson) {
    return;
  }

  const dependencies = {
    ...(composerJson.require ?? {}),
    ...(composerJson['require-dev'] ?? {}),
  };

  if (dependencies['laravel/framework'] || (await hasFile(cwd, 'artisan'))) {
    result.frameworks.push('Laravel');
  }

  if (dependencies['drupal/core']) {
    result.frameworks.push('Drupal');
  }

  if (dependencies['codeigniter4/framework']) {
    result.frameworks.push('CodeIgniter');
  }
}

async function detectPython(cwd: string, result: TechnologyInfo) {
  const hasRequirements = await hasFile(cwd, 'requirements.txt');

  const hasPyproject = await hasFile(cwd, 'pyproject.toml');

  const hasPipfile = await hasFile(cwd, 'Pipfile');

  if (!hasRequirements && !hasPyproject && !hasPipfile) {
    return;
  }

  result.languages.push('Python');

  if (hasRequirements) {
    result.packageManagers.push('pip');
  }

  if (hasPipfile) {
    result.packageManagers.push('Pipenv');
  }

  if (hasPyproject) {
    result.packageManagers.push('pyproject');
  }

  if (await hasFile(cwd, 'manage.py')) {
    result.frameworks.push('Django');
  }

  if (await hasFile(cwd, 'app.py')) {
    result.frameworks.push('Flask/FastAPI');
  }
}

async function detectJava(cwd: string, result: TechnologyInfo) {
  const hasMaven = await hasFile(cwd, 'pom.xml');

  const hasGradle =
    (await hasFile(cwd, 'build.gradle')) || (await hasFile(cwd, 'build.gradle.kts'));

  if (!hasMaven && !hasGradle) {
    return;
  }

  result.languages.push('Java');

  if (hasMaven) {
    result.packageManagers.push('Maven');
  }

  if (hasGradle) {
    result.packageManagers.push('Gradle');
  }
}

async function detectGo(cwd: string, result: TechnologyInfo) {
  if (!(await hasFile(cwd, 'go.mod'))) {
    return;
  }

  result.languages.push('Go');
  result.packageManagers.push('Go Modules');
}

async function detectRust(cwd: string, result: TechnologyInfo) {
  if (!(await hasFile(cwd, 'Cargo.toml'))) {
    return;
  }

  result.languages.push('Rust');
  result.packageManagers.push('Cargo');
}

export async function detectTechnology(cwd: string): Promise<TechnologyInfo> {
  const result: TechnologyInfo = {
    languages: [],
    frameworks: [],
    packageManagers: [],
  };

  await Promise.all([
    detectNode(cwd, result),
    detectPHP(cwd, result),
    detectPython(cwd, result),
    detectJava(cwd, result),
    detectGo(cwd, result),
    detectRust(cwd, result),
  ]);

  result.languages = [...new Set(result.languages)];

  result.frameworks = [...new Set(result.frameworks)];

  result.packageManagers = [...new Set(result.packageManagers)];

  return result;
}
