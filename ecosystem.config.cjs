// PM2 process config for the Gleekids frontend.
//
// This serves the built static site (dist/) with SPA fallback so client-side
// routes like /admin work on refresh/deep-link.
//
// Build first, then start:
//   npm run build
//   npm run pm2:start
const path = require('node:path')

module.exports = {
  apps: [
    {
      name: 'gleekids-web',
      script: path.join(__dirname, 'node_modules', 'serve', 'build', 'main.js'),
      // -s = single-page app (fallback to index.html), -l = listen port
      args: ['-s', 'dist', '-l', '4173'],
      cwd: __dirname,
      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      watch: false,
      max_memory_restart: '256M',
      env: {
        NODE_ENV: 'production',
      },
    },
  ],
}
