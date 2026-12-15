// eslint-disable-next-line @typescript-eslint/no-require-imports
const path = require('node:path')

module.exports = {
  apps: [
    {
      name: 'rom-hub',
      script: '.next/standalone/server.js',
      cwd: __dirname,
      // caminho absoluto: no modo cluster o Node lê o --env-file antes de
      // entrar no `cwd`; segredos em runtime, as NEXT_PUBLIC_* já vêm do build
      node_args: `--env-file=${path.join(__dirname, '.env.production')}`,
      env: {
        PORT: 6900,
        NODE_ENV: 'production',
        // só o túnel e o Caddy acessam; fixo porque o shell já define HOSTNAME
        HOSTNAME: '127.0.0.1',
      },
      // o cache do /status fica na memória do processo: uma instância só
      instances: 1,
      exec_mode: 'cluster',
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      error_file: './logs/error.log',
      out_file: './logs/out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true,
      time: true,
    },
  ],
}
