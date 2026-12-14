import nconf from 'nconf';
import {
  NotFound,
} from '../libs/errors';

export default function ensureTimeTravelMode (req, res, next) {
  const enabled = String(nconf.get('TIME_TRAVEL_ENABLED')) === 'true';
  const isProduction = String(nconf.get('BASE_URL')).includes('//habitica.com');
  if (enabled && !isProduction) {
    next();
  } else {
    next(new NotFound());
  }
}
