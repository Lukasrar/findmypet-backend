// migrate-mongo-config.js
process.loadEnvFile('.env');

const url = process.env.MONGODB_URI;
const databaseName = new URL(url).pathname.slice(1);

const config = {
  mongodb: {
    url,
    databaseName,
    options: {},
  },
  migrationsDir: 'migrations',
  changelogCollectionName: 'changelog',
  lockCollectionName: 'changelog_lock',
  lockTtl: 0,
  migrationFileExtension: '.js',
  useFileHash: false,
  moduleSystem: 'esm',
};

export default config;
