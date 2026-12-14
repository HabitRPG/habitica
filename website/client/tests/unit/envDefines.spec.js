import { describe, expect, test } from 'vitest';
import getEnvDefines from '../../envDefines.mjs';

const config = overrides => key => ({
  DEBUG_ENABLED: 'true',
  TIME_TRAVEL_ENABLED: 'true',
  BASE_URL: 'http://localhost:8080',
  ...overrides,
})[key];

describe('getEnvDefines', () => {
  test('keeps debug flags on non-production setups', () => {
    const defines = getEnvDefines(config());
    expect(defines['import.meta.env.DEBUG_ENABLED']).to.equal("'true'");
    expect(defines['import.meta.env.TIME_TRAVEL_ENABLED']).to.equal("'true'");
  });

  ['https://habitica.com', 'https://habitica.com/', 'http://habitica.com'].forEach(BASE_URL => {
    test(`forces debug flags off for production (${BASE_URL})`, () => {
      const defines = getEnvDefines(config({ BASE_URL }));
      ['DEBUG_ENABLED', 'TIME_TRAVEL_ENABLED'].forEach(key => {
        expect(defines[`import.meta.env.${key}`]).to.equal('false');
        expect(defines[`process.env.${key}`]).to.equal('false');
      });
    });
  });
});
