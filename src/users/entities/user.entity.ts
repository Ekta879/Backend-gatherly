
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type UserDocument = User & Document;

@Schema({ timestamps: true, collection: 'users' })
export class User {
  @Prop({
    required: [true, 'Please add your full name'],
    trim: true,
  })
  name: string;

  @Prop({
    required: [true, 'Please add an email'],
    unique: true,
    trim: true,
    lowercase: true,
  })
  email: string;

  @Prop({
    required: [true, 'Please add a password'],
    select: false,
  })
  password: string;
}

export const UserSchema = SchemaFactory.createForClass(User);
