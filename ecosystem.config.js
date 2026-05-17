module.exports = {
  apps: [{
    name: 'origoerp-backend',
    script: 'npm',
    args: 'start',
    env: {
      NODE_ENV: 'production',
      DATABASE_URL: 'postgresql://origoerp:origoerp123@localhost:5432/origoerp_prod',
      STRIPE_SECRET_KEY: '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',
      STRIPE_WEBHOOK_SECRET: 'whsec_test_secret',
      PORT: '3000'
    }
  }]
};
