import nconf from 'nconf';
import express from 'express';
import http from 'http';
import mongoose from 'mongoose';
import redis from 'ioredis';
import logger from './libs/logger';

// Setup translations
// Must come before attach middlewares so Mongoose validations can use translations
import './libs/i18n';

import attachMiddlewares from './middlewares/index';

// Load config files
import connectToMongoDB from './libs/mongoose';
import './libs/setupPassport';
import './libs/setupFirebase';

// Load some schemas & models
import './models/challenge';
import './models/group';
import './models/user';
import SERVER_STATUS from './libs/serverStatus';

connectToMongoDB();

const server = http.createServer();
// Googles load balancer has a timeout of 600s. we need to be longer.
server.keepAliveTimeout = 610 * 1000;
const app = express();

process.on('SIGTERM', async () => {
  server.close(async () => {
    await mongoose.disconnect();
    if (redis.quit) {
      await redis.quit();
    }
    process.exit(0);
  });
});

app.set('port', nconf.get('PORT'));

attachMiddlewares(app, server);

server.on('request', app);
server.listen(app.get('port'), () => {
  logger.info(`Express server listening on port ${app.get('port')}`);
  SERVER_STATUS.EXPRESS = true;
});

export default server;
