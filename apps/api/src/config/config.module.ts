import { Global, Module } from '@nestjs/common';
import * as dotenv from 'dotenv';
import * as fs from 'fs';
import * as path from 'path';

@Global()
@Module({})
export class ConfigModule {
  constructor() {
    dotenv.config();
    const dbPath = process.env['DB_PATH'] ?? 'tmp/dev.sqlite';
    const dir = path.dirname(dbPath);
    if (dir && dir !== '.' && !fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  }
}
