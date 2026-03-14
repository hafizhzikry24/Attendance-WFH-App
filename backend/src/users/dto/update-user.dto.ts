import { PartialType } from '@nestjs/mapped-types';
import { CreateUserDto } from './create-user.dto';

/**
 * Data transfer object for updating a user
 */
export class UpdateUserDto extends PartialType(CreateUserDto) {}
