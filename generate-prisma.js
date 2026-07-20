#!/usr/bin/env node
const { execSync } = require('child_process');

console.log('Generating Prisma Client...');
try {
  const result = execSync('npx prisma generate --skip-engine-check', {
    cwd: process.cwd(),
    stdio: 'inherit',
    env: { ...process.env, SKIP_ENGINE_CHECK: 'true' },
  });
  console.log('✓ Prisma Client generated successfully');
  process.exit(0);
} catch (error) {
  console.error('✗ Failed to generate Prisma Client:', error.message);
  process.exit(1);
}
