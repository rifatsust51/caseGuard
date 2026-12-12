import { Controller, Get } from '@nestjs/common';
import { Logger } from '@nestjs/common';

@Controller()
export class AppController {

    private readonly logger = new Logger(AppController.name)
    @Get('ping')
    ping(): { ok: boolean } {
        this.logger.log('ping handled');
        return { ok: false };
    }
}