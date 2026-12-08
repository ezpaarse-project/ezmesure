const path = require('path');
const { format } = require('winston');

const oneMinute = 60;
const oneHour = 60 * oneMinute;

module.exports = {
  port: 3000,
  elasticsearch: {
    scheme: 'https',
    port: 9200,
    host: 'localhost',
    url: '',
    user: 'elastic',
    password: 'changeme',
    syncSchedule: '0 0 0 * * *',
  },
  kibana: {
    username: '',
    password: '',
    port: 5601,
    host: 'localhost',
    url: '',
    dateFormat: 'DD MMM YYYY',
    defaultRoute: '/app/dashboards',
    syncSchedule: '0 0 0 * * *',
  },
  redis: {
    host: 'localhost',
    port: 6379,
    password: 'changeme',
  },
  smtp: {
    host: 'localhost',
    port: 25,
    secure: false,
    ignoreTLS: false,
  },
  emails: {
    summary: {
      schedule: '0 0 * * * *',
    },
    cleanup: {
      schedule: '0 0 * * * *',
      maxDayAge: 7,
    },
  },
  ezreeport: {
    host: 'ezreeport',
    port: 8080,
    syncSchedule: '0 0 0 * * *',
    apiKey: '00000000-0000-0000-0000-000000000000',
  },
  logs: {
    level: 'info',
    sse: {
      maxPoolSize: 20,
      heartbeatInterval: 10000,
    },
    app: {
      Console: {
        format: format.combine(
          format.colorize(),
          format.timestamp(),
          format.printf((info) => `${info.timestamp} ${info.level}: ${info.message}`),
        ),
      },
      Buffered: {
        size: 500,
        format: format.combine(
          format.timestamp(),
        ),
      },
    },
    http: {
      Console: {
        format: format.combine(
          format.colorize(),
          format.metadata(),
          format.timestamp(),
          format.printf((info) => `${info.timestamp} ${info.level}: ${Object.entries(info.metadata).map((entry) => entry.join('=')).join(' ')}`),
        ),
      },
    },
  },
  auth: {
    profileUri: '',
    secret: 'some-secret',
    cookie: 'eztoken',
    oidc: {
      client: {
        id: 'changeme',
        secret: 'changeme',
      },
      uris: {
        discovery: '',
        // or
        issuer: '',
        authorization: '',
        token: '',
        introspection: '',
        userinfo: '',
      },
      scopes: ['openid', 'profile', 'email', 'offline_access'],
    },
  },
  admin: {
    username: 'ezmesure-admin',
    fullName: 'ezMESURE Administrator',
    password: 'changeme',
    email: 'admin@example.com',
  },
  storage: {
    path: path.resolve(__dirname, '../storage'),
  },
  ezpaarse: {
    upload: {
      bulkSize: 2000,
      bulkMaxTries: 5,
      bulkBaseRetryDelay: 1000,
    },
  },
  jobs: {
    harvest: {
      concurrency: 1,
      maxDeferrals: 5,
      deferralBackoffDuration: 10 * oneMinute,
      busyBackoffDuration: 10 * oneMinute,
      cancelSchedule: '0 0 0 * * *',
    },
  },
  counter: {
    registryUrl: 'https://registry.countermetrics.org',
    defaultHarvestedReports: [
      'dr',
      'dr_d1',
      'ir',
      'pr',
      'pr_p1',
      'tr',
      'tr_b1',
      'tr_j1',
    ],
    clean: {
      schedule: '0 0 0 * * *',
      maxDayAge: 7,
    },
    deleteJobs: {
      schedule: '0 2 * * SAT',
    },
    deleteSushi: {
      schedule: '0 */15 * * * *',
      followInterval: 10000,
    },
    alerts: {
      harvestedButUnsupported: {
        schedule: '0 0 0 * * 0',
      },
      endpoint: {
        schedule: '0 0 0 * * *',
      },
    },
  },
  users: {
    clean: {
      schedule: '0 0 0 * * *',
    },
    deleteDurationDays: 7,
    impersonateDuration: 3 * 60 * oneMinute,
  },
  testUsers: {
    lifespan: {
      max: 24 * 60,
      default: 60,
    },
    clean: {
      schedule: '0 */15 * * * *',
    },
  },
  notifications: {
    sender: 'ezMESURE <noreply.ezmesure@localhost.fr>',
    replyTo: '',
    cron: '0 0 0 * * *',
    sendEmptyActivity: true,
  },
  opendata: {
    index: 'opendata',
    cron: '0 0 0 * * *',
  },
  cypher: {
    secret: 'some-secret',
  },
  cache: {
    duration: {
      loginState: oneHour * 1000,
      harvestMatrix: 10 * oneMinute * 1000,
      harvestSessionJobs: 5 * oneMinute * 1000,
      harvestSessionStatus: 24 * oneHour * 1000,
      institutionHarvestable: 5 * oneMinute * 1000,
      institutionReporting: 24 * oneHour * 1000,
      counterRegistry: 24 * oneHour * 1000,
    },
  },
  homepage: {
    features: ['dashboard', 'repository', 'ezpaarse', 'counter', 'reporting'],
    logos: ['slsp', 'csal', 'epfl', 'unige', 'cnrs', 'couperin'],
  },
  defaultLocale: 'en',
  appName: 'ezMESURE',
  instanceName: '',
  publicUrl: 'https://ezmesure.couperin.org',
};
