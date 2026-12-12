import 'reflect-metadata'

import { NestFactory } from '@nestjs/core'

import { ConfigService } from '@nestjs/config'

import type { Env } from './config/env.schema.js'

import { FastifyAdapter, type NestFastifyApplication } from '@nestjs/platform-fastify'

import { AppModule } from './app.module.js'

import { Logger } from 'nestjs-pino'


async function bootstrap(): Promise<void> {
    const app = await NestFactory.create<NestFastifyApplication>(
        AppModule,
        new FastifyAdapter(),
        { bufferLogs: true },
    );

    app.useLogger(app.get(Logger));

    const config = app.get<ConfigService<Env, true>>(ConfigService);



    await app.listen({
        port: config.get('PORT', { infer: true }),
        host: '0.0.0.0'
    });
}

void bootstrap();