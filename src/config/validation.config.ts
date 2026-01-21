import { BadRequestException, ValidationPipeOptions } from '@nestjs/common';
import { ValidationError } from 'class-validator';

const formatNestedErrors = (
  errors: ValidationError[],
  parentPath = '',
): Record<string, string> => {
  const result: Record<string, string> = {};

  for (const error of errors) {
    const propertyPath = parentPath
      ? `${parentPath}.${error.property}`
      : error.property;

    // Check for duplicate array validation
    if (
      error.constraints?.uniqueArrayProperty &&
      error.target &&
      (error.target as Record<string, unknown>).__duplicates
    ) {
      const dupInfo = (error.target as Record<string, unknown>)
        .__duplicates as {
        property: string;
        field: string;
        duplicates: { value: unknown; indexes: number[] }[];
      };

      dupInfo.duplicates.forEach((dup) => {
        dup.indexes.forEach((idx) => {
          result[`${dupInfo.property}.${idx}.${dupInfo.field}`] =
            `Duplicate value '${String(dup.value)}'`;
        });
      });
      continue;
    }

    // If has constraints, return the first constraint message
    if (error.constraints) {
      result[propertyPath] = Object.values(error.constraints)[0];
    }

    // If has children, recursively process them
    if (error.children && error.children.length > 0) {
      const childErrors = formatNestedErrors(error.children, propertyPath);
      Object.assign(result, childErrors);
    }
  }

  return result;
};

export const validationPipeConfig: ValidationPipeOptions = {
  transform: true,
  whitelist: true,
  forbidNonWhitelisted: false,
  transformOptions: {
    enableImplicitConversion: true,
  },
  exceptionFactory: (errors) => {
    const formattedErrors = formatNestedErrors(errors);

    return new BadRequestException({
      message: 'Validation failed. Please check your input and try again.',
      errors: formattedErrors,
    });
  },
};
