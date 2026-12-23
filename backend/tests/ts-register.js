const fs = require('fs');
const ts = require('typescript');

process.env.NODE_ENV = process.env.NODE_ENV || 'test';
process.env.DATABASE_URL =
  process.env.DATABASE_URL || 'postgresql://test:test@localhost:5432/testdb?schema=public';
process.env.DIRECT_URL =
  process.env.DIRECT_URL || 'postgresql://test:test@localhost:5432/testdb?schema=public';
process.env.JWT_SECRET =
  process.env.JWT_SECRET || 'test-secret-key-for-ci-pipeline-only-not-production';
process.env.REFRESH_TOKEN_SECRET =
  process.env.REFRESH_TOKEN_SECRET || 'test-refresh-secret-key-for-ci-only';
process.env.PII_ENCRYPTION_KEY =
  process.env.PII_ENCRYPTION_KEY ||
  '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef';
process.env.FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

if (!require.extensions['.ts']) {
  require.extensions['.ts'] = function (module, filename) {
    const source = fs.readFileSync(filename, 'utf8');
    const { outputText } = ts.transpileModule(source, {
      fileName: filename,
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2020,
        esModuleInterop: true,
        allowSyntheticDefaultImports: true,
        resolveJsonModule: true,
      },
    });
    return module._compile(outputText, filename);
  };
}
