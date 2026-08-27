import ENV from '../../env';

// The error-reporting SDK is only initialized when enabled, so load it on
// demand instead of shipping it with the entry bundle for every install.
if (ENV.SENTRY_ENABLED === 'true') {
  void import('@sentry/browser').then((Sentry) => {
    Sentry.init({ dsn: ENV.SENTRY_URL });
  });
}
