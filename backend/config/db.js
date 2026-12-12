const fs = require('fs');
const os = require('os');
const path = require('path');
const mongoose = require('mongoose');

let memoryServer = null;
let isShuttingDown = false;
let restartPromise = null;

const MIN_DISK_BYTES_FOR_WIREDTIGER = 500 * 1024 * 1024; // 500 MB

/**
 * Checks free disk space for a directory/drive using Node's fs.statfsSync.
 */
const getFreeSpaceBytes = (targetPath) => {
  try {
    const stat = fs.statfsSync(targetPath);
    return stat.bavail * stat.bsize;
  } catch {
    return 0;
  }
};

/**
 * Picks a OneDrive-free directory with enough disk space for MongoDB WiredTiger.
 * Prefers D:\personal-habit-tracker-db if D:\ exists and has >= 500 MB free,
 * otherwise falls back to ~/.personal-habit-tracker-db or ephemeralForTest in low-disk environments.
 */
const chooseLocalStorageConfig = () => {
  const candidates = [];
  if (process.platform === 'win32' && fs.existsSync('D:\\')) {
    candidates.push('D:\\personal-habit-tracker-db');
  }
  candidates.push(path.join(os.homedir(), '.personal-habit-tracker-db'));

  for (const dirPath of candidates) {
    const rootPath = path.parse(dirPath).root;
    if (getFreeSpaceBytes(rootPath) >= MIN_DISK_BYTES_FOR_WIREDTIGER) {
      fs.mkdirSync(dirPath, { recursive: true });
      return { dbPath: dirPath, storageEngine: 'wiredTiger' };
    }
  }

  console.warn(
    'Low disk space detected (<500 MB free). Starting in-memory MongoDB (ephemeralForTest).'
  );
  return { dbPath: undefined, storageEngine: 'ephemeralForTest' };
};

/**
 * Starts the local development MongoDB server and returns its connection URI.
 */
const startLocalDevMongo = async () => {
  const { MongoMemoryServer } = require('mongodb-memory-server');
  const { dbPath, storageEngine } = chooseLocalStorageConfig();

  if (dbPath) {
    const lockFile = path.join(dbPath, 'mongod.lock');
    if (fs.existsSync(lockFile)) {
      try {
        fs.unlinkSync(lockFile);
      } catch {
        // Ignore if locked by another process
      }
    }
  }

  const instanceConfig = {
    dbName: 'personal-habit-tracker',
    storageEngine,
  };
  if (dbPath) {
    instanceConfig.dbPath = dbPath;
  }

  memoryServer = await MongoMemoryServer.create({
    instance: instanceConfig,
  });

  if (dbPath) {
    console.log(`Local MongoDB storage path: ${dbPath}`);
  }

  // Auto-recover if the local mongod child process ever exits unexpectedly
  if (memoryServer.instanceInfo?.instance?.mongodProcess) {
    memoryServer.instanceInfo.instance.mongodProcess.once(
      'exit',
      async (code) => {
        if (!isShuttingDown) {
          console.warn(
            `Local MongoDB process exited unexpectedly (code ${code}). Restarting...`
          );
          await ensureLocalMongoConnected();
        }
      }
    );
  }

  return memoryServer.getUri('personal-habit-tracker');
};

/**
 * Ensures the local development MongoDB connection stays active.
 */
const ensureLocalMongoConnected = async () => {
  if (isShuttingDown || restartPromise) {
    return restartPromise;
  }

  restartPromise = (async () => {
    try {
      if (mongoose.connection.readyState === 1) {
        return;
      }
      if (memoryServer) {
        await memoryServer.stop().catch(() => {});
        memoryServer = null;
      }
      await mongoose.disconnect().catch(() => {});
      const connectionString = await startLocalDevMongo();
      await mongoose.connect(connectionString);
      console.log('Local MongoDB reconnected successfully.');
    } catch (err) {
      console.error('Failed to restart local MongoDB:', err.message);
    } finally {
      restartPromise = null;
    }
  })();

  return restartPromise;
};

/**
 * Connects the Express backend to MongoDB using Mongoose.
 * - In production (or when a real MONGO_URI is provided), connects directly to MongoDB Atlas / local mongod.
 * - In local development when MONGO_URI is set to "local-memory" (or omitted),
 *   starts a self-contained local MongoDB instance outside OneDrive.
 */
const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;
  const useLocalDevMongo =
    !mongoUri ||
    mongoUri === 'local-memory' ||
    mongoUri.includes('<username>');

  if (useLocalDevMongo && process.env.NODE_ENV === 'production') {
    console.error(
      'Error: Valid MONGO_URI must be set in environment variables for production.'
    );
    process.exit(1);
  }

  try {
    let connectionString = mongoUri;

    if (useLocalDevMongo) {
      connectionString = await startLocalDevMongo();
      console.log('Started local development MongoDB instance.');
    }

    const conn = await mongoose.connect(connectionString);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

const disconnectDB = async () => {
  isShuttingDown = true;
  await mongoose.disconnect().catch(() => {});
  if (memoryServer) {
    await memoryServer.stop().catch(() => {});
    memoryServer = null;
  }
};

module.exports = connectDB;
module.exports.disconnectDB = disconnectDB;
