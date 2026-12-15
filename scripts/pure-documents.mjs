// Post-processes generated documents: marks them side-effect free so the bundler drops the
// ones the app never uses, and collapses query whitespace so the strings ship smaller.
import { readFileSync, writeFileSync } from 'node:fs';
const file = new URL('../src/data/gql/graphql.ts', import.meta.url);
const src = readFileSync(file, 'utf8')
  .replaceAll(/(?<!\/\*#__PURE__\*\/ )new TypedDocumentString\(/g, '/*#__PURE__*/ new TypedDocumentString(')
  .replaceAll(/new TypedDocumentString\(`([\s\S]*?)`/g, (_, body) => `new TypedDocumentString(\`${body.replace(/\s+/g, ' ').trim()}\``);
writeFileSync(file, src);
