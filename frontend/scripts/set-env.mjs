import { writeFileSync } from 'node:fs';

const apiBaseUrl = process.env.API_BASE_URL || 'http://localhost:3000/api/v1';
const content = `export const environment = {\n  apiBaseUrl: ${JSON.stringify(apiBaseUrl)},\n};\n`;
writeFileSync(new URL('../src/environments/environment.ts', import.meta.url), content);
