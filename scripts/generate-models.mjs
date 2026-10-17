// Keep the catalog, project schema and browser validator in sync.
await import('./generate-catalog.mjs');
await import('./generate-analog-schema.mjs');
await import('./generate-validator.mjs');
