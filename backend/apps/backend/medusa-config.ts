import crypto from 'crypto'

// Polyfill crypto.hash for Node versions < 20.12 (e.g. Node 20.7.0) used by Vite
if (!(crypto as any).hash) {
  (crypto as any).hash = function (algorithm: string, data: any, outputEncoding?: any) {
    const hash = crypto.createHash(algorithm).update(data)
    return outputEncoding ? hash.digest(outputEncoding) : hash.digest()
  }
}

import { loadEnv, defineConfig } from '@medusajs/framework/utils'

loadEnv(process.env.NODE_ENV || 'development', process.cwd())

const storeUrl = process.env.STORE_URL || 'http://localhost:9001'

module.exports = defineConfig({
  projectConfig: {
    databaseUrl: process.env.DATABASE_URL,
    databaseDriverOptions: (process.env.DATABASE_URL?.includes('supabase.co') || process.env.NODE_ENV === 'production')
      ? { connection: { ssl: { rejectUnauthorized: false } } }
      : {},
    http: {
      storeCors: process.env.STORE_CORS || 'http://localhost:3000,http://localhost:8000',
      adminCors: process.env.ADMIN_CORS || 'http://localhost:5173,http://localhost:9000,http://localhost:9001',
      authCors: process.env.AUTH_CORS || 'http://localhost:3000,http://localhost:5173,http://localhost:9000,http://localhost:9001,http://localhost:8000',
      jwtSecret: process.env.JWT_SECRET || 'supersecret',
      cookieSecret: process.env.COOKIE_SECRET || 'supersecret',
    }
  },
  modules: [
    {
      resolve: './src/modules/pin-shop',
    },
    {
      resolve: '@medusajs/file',
      options: {
        providers: [
          {
            resolve: '@medusajs/file-local',
            id: 'local',
            is_default: true,
            options: {
              upload_dir: 'static',
              backend_url: `${storeUrl}/static`,
            },
          },
        ],
      },
    },
  ],
})
