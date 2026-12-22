import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { UsersModule } from './users/users.module.js';
import { MongooseModule } from '@nestjs/mongoose';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    // MongoDB Connection
    MongooseModule.forRoot(
      'mongodb://localhost:27017/backend-gatherly',
    ),

    // Observe Module
    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
      appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
      serviceId: 'gatherly_backend',
    }),

    // Users Module
    UsersModule,
  ],

  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}