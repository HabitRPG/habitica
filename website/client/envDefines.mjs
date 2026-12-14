const envVars = [
  'EMAILS_COMMUNITY_MANAGER_EMAIL',
  'EMAILS_TECH_ASSISTANCE_EMAIL',
  'EMAILS_PRESS_ENQUIRY_EMAIL',
  'STRIPE_PUB_KEY',
  'GOOGLE_CLIENT_ID',
  'APPLE_AUTH_CLIENT_ID',
  'LOGGLY_CLIENT_TOKEN',
  'TRUSTED_DOMAINS',
  'TIME_TRAVEL_ENABLED',
  'DEBUG_ENABLED',
  'ENABLE_ADMIN_PANEL',
  'CONTENT_SWITCHOVER_TIME_OFFSET',
  'PLAY_CONSOLE_ORDERS_BASE_URL',
];

export default function getEnvDefines (get) {
  const envObject = {};

  envVars
    .forEach(key => {
      envObject[`import.meta.env.${key}`] = `'${get(key)}'`;
      envObject[`process.env.${key}`] = `'${get(key)}'`;
    });
  if (String(get('BASE_URL')).indexOf('//habitica.com') !== -1) {
    ['DEBUG_ENABLED', 'TIME_TRAVEL_ENABLED'].forEach(key => {
      envObject[`import.meta.env.${key}`] = 'false';
      envObject[`process.env.${key}`] = 'false';
    });
  }
  return envObject;
}
