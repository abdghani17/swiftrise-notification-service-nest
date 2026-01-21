import { execSync } from 'child_process';

const migrationName: string | undefined = process.env.npm_config_name;

if (!migrationName) {
  console.error('❌ Error: Migration name is required');
  console.log('Usage: npm run migration:generate --name=MigrationName');
  process.exit(1);
}

if (!/^[a-zA-Z0-9_]+$/.test(migrationName)) {
  console.error(
    '❌ Error: Migration name can only contain letters, numbers, and underscores',
  );
  process.exit(1);
}

const command = `npm run typeorm -- migration:generate src/database/migrations/${migrationName} -d src/database/data-source.ts`;

console.log(`🔄 Generating migration: ${migrationName}...`);

try {
  execSync(command, { stdio: 'inherit' });
  console.log(`✅ Migration ${migrationName} generated successfully!`);
} catch {
  console.error('❌ Failed to generate migration');
  process.exit(1);
}
