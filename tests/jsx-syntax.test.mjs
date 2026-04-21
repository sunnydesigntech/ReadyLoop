import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from '@babel/parser';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const LIB = join(ROOT, 'lib');

export default {
  'all JSX source files parse cleanly'() {
    const files = readdirSync(LIB).filter(name => name.endsWith('.jsx'));
    for (const file of files) {
      const source = readFileSync(join(LIB, file), 'utf8');
      assert.doesNotThrow(
        () => parse(source, { sourceType: 'module', plugins: ['jsx'] }),
        `JSX parse failed for ${file}`
      );
    }
  },
};
