import { PartialType } from '@nestjs/mapped-types';
import { CreateEmployeeDto } from './create-employee.dto';

/**
 * Data transfer object for updating an employee
 */
export class UpdateEmployeeDto extends PartialType(CreateEmployeeDto) { }
