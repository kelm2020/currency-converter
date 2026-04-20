import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const rootDir = process.cwd();
const srcDir = path.join(rootDir, 'src');
const outputFile = path.join(
  rootDir,
  'automation',
  'generated',
  'react19-modernization-report.md'
);

async function collectFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = await Promise.all(
    entries.map(async (entry) => {
      const fullPath = path.join(directory, entry.name);
      if (entry.isDirectory()) {
        return collectFiles(fullPath);
      }
      return /\.(ts|tsx)$/.test(entry.name) ? [fullPath] : [];
    })
  );

  return files.flat();
}

function relative(filePath) {
  return path.relative(rootDir, filePath).replaceAll(path.sep, '/');
}

function addFinding(findings, category, filePath, rationale, impact, priority, recommendation) {
  findings.push({
    category,
    filePath: relative(filePath),
    rationale,
    impact,
    priority,
    recommendation,
  });
}

async function main() {
  const files = await collectFiles(srcDir);
  const findings = [];

  for (const file of files) {
    const sourceCode = await readFile(file, 'utf8');
    const isClientComponent = sourceCode.includes("'use client'") || sourceCode.includes('"use client"');

    if (isClientComponent && /useState<[^>]*>\([^)]*\)\s*;?/m.test(sourceCode) && /(isLoading|isError|isPending)/.test(sourceCode)) {
      addFinding(
        findings,
        'Actions / useActionState',
        file,
        'Se detectó manejo manual de estado de carga o error en un componente cliente.',
        'Potencial reducción de boilerplate de UI y mejor integración con transiciones o acciones nativas.',
        'medium',
        'Evaluar migrar estados manuales de submit a `useActionState` o a una Action integrada con transición.'
      );
    }

    if (isClientComponent && /fetch\s*\(/.test(sourceCode)) {
      addFinding(
        findings,
        'Server Actions / Data Boundary',
        file,
        'Hay fetch directo en capa cliente; revisar si parte de esta interacción puede moverse a Server Functions o a una frontera más server-first.',
        'Menos JavaScript cliente y menos coordinación manual entre loading, error y data.',
        'high',
        'Revisar si la mutación o la coordinación de datos puede pasar a Server Functions / Server Actions.'
      );
    }

    if (/useOptimistic/.test(sourceCode)) {
      addFinding(
        findings,
        'Optimistic Updates',
        file,
        'El archivo ya usa `useOptimistic`; conviene revisar si la experiencia y los boundaries están alineados con las acciones reales.',
        'Mejora de respuesta percibida sin sobrehidratar el cliente.',
        'low',
        'Auditar si el optimistic state está asociado a una Action o transición real.'
      );
    }
  }

  const loadingFileExists = files.some((file) => relative(file).endsWith('loading.tsx'));
  if (!loadingFileExists) {
    findings.push({
      category: 'Streaming & Suspense',
      filePath: 'src/app',
      rationale:
        'No se detectó `loading.tsx` a nivel de ruta; hay una oportunidad de revisar si el App Router puede entregar una UX más progresiva.',
      impact:
        'Mejor TTI percibido y menos bloqueo visual mientras llegan datos del servidor.',
      priority: 'medium',
      recommendation:
        'Evaluar si conviene introducir `loading.tsx`, boundaries de `Suspense` o streaming progresivo en rutas con fetching pesado.',
    });
  }

  const lines = [
    '# React 19 Modernization Report',
    '',
    '> Reporte heurístico inicial. No reemplaza revisión humana; prioriza oportunidades de modernización.',
    '',
    `Generated at: ${new Date().toISOString()}`,
    '',
  ];

  if (findings.length === 0) {
    lines.push('No se detectaron oportunidades obvias con las heurísticas actuales.');
  } else {
    for (const finding of findings) {
      lines.push(`## ${finding.category}`);
      lines.push('');
      lines.push(`- file: \`${finding.filePath}\``);
      lines.push(`- priority: ${finding.priority}`);
      lines.push(`- rationale: ${finding.rationale}`);
      lines.push(`- performance-impact: ${finding.impact}`);
      lines.push(`- recommended-action: ${finding.recommendation}`);
      lines.push('');
    }
  }

  await mkdir(path.dirname(outputFile), { recursive: true });
  await writeFile(outputFile, lines.join('\n'), 'utf8');
  console.log(`React 19 modernization report written to ${relative(outputFile)}.`);
}

main().catch((error) => {
  console.error('React 19 modernization report failed.');
  console.error(error);
  process.exitCode = 1;
});
