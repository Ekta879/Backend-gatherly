import {BadRequestException,Injectable,NotFoundException,} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { InjectModel } from '@nestjs/mongoose';
import { User, UserDocument } from './entities/user.entity.js';
import { isValidObjectId, Model } from 'mongoose';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
  ) {}

  async create(createUserDto: CreateUserDto) {
    return this.register(createUserDto);
  }

  async findAll() {
    const users = await this.userModel.find().select('-password');
    return users.map((user) => this.toPublicUser(user));
  }

  async findOne(id: string) {
    this.validateObjectId(id);

    const user = await this.userModel.findById(id).select('-password');
    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.toPublicUser(user);
  }

  async update(id: string, updateUserDto: UpdateUserDto) {
    this.validateObjectId(id);

    const user = await this.userModel.findById(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (updateUserDto.email !== undefined) {
      const email = updateUserDto.email.toLowerCase().trim();
      const existingEmail = await this.userModel.findOne({
        email,
        _id: { $ne: user._id },
      });
      if (existingEmail) {
        throw new BadRequestException('Email already exists');
      }
      user.email = email;
    }

    if (updateUserDto.name !== undefined) {
      user.name = updateUserDto.name.trim();
    }

    if (updateUserDto.password !== undefined) {
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(updateUserDto.password, salt);
    }

    await user.save();
    return this.toPublicUser(user);
  }

  async remove(id: string) {
    this.validateObjectId(id);

    const user = await this.userModel.findByIdAndDelete(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    return {
      message: 'User deleted successfully',
      user: this.toPublicUser(user),
    };
  }

  async register(createUserDto: CreateUserDto) {

    // Check duplicate emails
    const email = createUserDto.email.toLowerCase().trim();

    const existingEmail = await this.userModel.findOne({ email });

    if (existingEmail) {
      throw new BadRequestException('Email already exists');
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);

    const hashedPassword = await bcrypt.hash(
      createUserDto.password,
      salt,
    );

    // Build user
    const user = new this.userModel({
      name: createUserDto.name.trim(),
      email,
      password: hashedPassword,
    });

    // Save user
    try {
      await user.save();
    } catch (error: unknown) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 11000
      ) {
        throw new BadRequestException('Email already exists');
      }
      throw error;
    }

    // Return response
    return {
      message: 'Registration successful',
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
      },
    };
  }

  private validateObjectId(id: string): void {
    if (!isValidObjectId(id)) {
      throw new BadRequestException('Invalid user id');
    }
  }

  private toPublicUser(user: UserDocument) {
    return {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
    };
  }
}
