import type { CodegenConfig } from '@graphql-codegen/cli';
import { addTypenameSelectionDocumentTransform } from '@graphql-codegen/client-preset';

/**
 * Typed documents for the Nimbus API, from the shared contract in muzz56/nimbus-api
 * (packages/client/schema.graphql and operations/*.graphql, copied into src/data/graphql/).
 * documentMode 'string' emits plain query strings, so the app sends them with fetch and
 * ships no GraphQL runtime. Run `npm run codegen` after copying a newer schema.
 * __typename is added to every selection (Apollo does this at runtime; a plain fetch client
 * doesn't), so union results such as `Quote | UserError` can be told apart.
 */
const config: CodegenConfig = {
  schema: './src/data/graphql/schema.graphql',
  documents: ['./src/data/graphql/*.graphql'],
  ignoreNoDocuments: false,
  generates: {
    './src/data/gql/': {
      preset: 'client',
      presetConfig: { fragmentMasking: false },
      documentTransforms: [addTypenameSelectionDocumentTransform],
      config: {
        documentMode: 'string',
        enumsAsTypes: true,
        useTypeImports: true,
        scalars: { DateTime: 'string', JSON: 'Record<string, unknown>' },
        skipTypename: false,
        nonOptionalTypename: true,
      },
    },
  },
};

export default config;
