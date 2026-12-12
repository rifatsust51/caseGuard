import { Module } from "@nestjs/common";

import { ConfigModule } from "@nestjs/config";

import { validateEnv } from "./config/env.schema.js";

import { AppController } from "./app.controller.js";

import { LoggerModule } from 'nestjs-pino';
import { ConfigService } from "@nestjs/config";

import type { Env } from "./config/env.schema.js";

import { TenantsModule } from './modules/tenants/index.js';
import { UsersModule } from './modules/users/index.js';
import { AuthModule } from './modules/auth/index.js';
import { CasesModule } from './modules/cases/index.js';
import { DocumentsModule } from './modules/documents/index.js';
import { AuditModule } from './modules/audit/index.js';



@Module(
    {
        imports: [
            TenantsModule, UsersModule, AuditModule, CasesModule, DocumentsModule, AuthModule,
            ConfigModule.forRoot({
                isGlobal: true,
                validate: validateEnv
            }),

            LoggerModule.forRootAsync({
                inject: [ConfigService],
                useFactory: (config: ConfigService<Env, true>) => {
                    const isDev = config.get('NODE_ENV', { infer: true }) === 'development';
                    return {
                        pinoHttp: {
                            level: config.get('LOG_LEVEL', { infer: true }),
                            redact: [
                                'req.headers.authorization', 'req.headers.cookie', 'res.headers["set-cookie"]',
                            ],
                            ...(isDev ? { transport: { target: 'pino-pretty' } } : {})
                        }
                    }
                }
            })
        ],
        controllers: [AppController]
    }
)

export class AppModule { } 