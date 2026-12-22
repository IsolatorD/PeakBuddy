import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(process.cwd(), 'src');
const violations = [];

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full);
    } else if (entry.name.endsWith('.tsx')) {
      checkTsxFile(full);
    }
  }
}

function checkTsxFile(filePath) {
  const rel = path.relative(process.cwd(), filePath);
  const content = fs.readFileSync(filePath, 'utf8');
  const lines = content.split('\n');

  if (content.includes('StyleSheet.create(')) {
    violations.push(`[styles] StyleSheet.create encontrado en ${rel} (mover a *.styles.ts)`);
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const lineNo = i + 1;

    if (/^(export\s+)?(interface|type)\s+[A-Z]/.test(line)) {
      violations.push(`[types] Declaración inline en ${rel}:${lineNo} (mover a *Interface.d.ts)`);
    }

    if ((rel.startsWith('src/components/') || rel.startsWith('src/features/')) && /^function\s+[a-z]/.test(line)) {
      violations.push(`[helpers] Función pura inline en ${rel}:${lineNo} (mover a *.helpers.ts)`);
    }

    if (
      (rel.startsWith('src/components/') || rel.startsWith('src/features/')) &&
      /(===|!==)\s*'[a-zA-Z0-9_-]+'/.test(line)
    ) {
      violations.push(`[magic-string] Comparación contra string literal en ${rel}:${lineNo} (usar *.constants.ts)`);
    }
  }

  if (rel.startsWith('src/app/') && !rel.endsWith('_layout.tsx') && lines.length > 40) {
    violations.push(`[screen] ${rel} tiene ${lines.length} líneas (debe ser un wrapper delgado <= 40 líneas)`);
  }
}

walk(ROOT);

if (violations.length > 0) {
  console.error(`\n❌ check:arch encontró ${violations.length} violación(es):\n`);
  for (const v of violations) console.error(`  - ${v}`);
  process.exit(1);
}

console.log('✅ check:arch — 0 violaciones de arquitectura en todo src/');
