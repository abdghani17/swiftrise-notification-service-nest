import { BadRequestException } from '@nestjs/common';

export class CustomValidationException extends BadRequestException {
  constructor(field: string, message: string);
  constructor(errors: Record<string, string>);
  constructor(errors: Record<string, string>[]);
  constructor(
    fieldOrErrors: string | Record<string, string> | Record<string, string>[],
    message?: string,
  ) {
    // Single field error: new CustomValidationException('email', 'Invalid')
    if (typeof fieldOrErrors === 'string' && message) {
      super({
        message: 'Validation failed. Please check your input and try again.',
        errors: [{ [fieldOrErrors]: message }],
      });
      return;
    }

    // Array of errors: new CustomValidationException([{ 'field.0.name': 'error' }])
    if (Array.isArray(fieldOrErrors)) {
      super({
        message: 'Validation failed. Please check your input and try again.',
        errors: fieldOrErrors,
      });
      return;
    }

    // Object errors: new CustomValidationException({ email: 'Invalid', name: 'Required' })
    if (typeof fieldOrErrors === 'object' && fieldOrErrors !== null) {
      const errors = Object.entries(fieldOrErrors).map(([field, msg]) => ({
        [field]: msg,
      }));

      super({
        message: 'Validation failed. Please check your input and try again.',
        errors,
      });
      return;
    }

    throw new Error('Invalid constructor arguments');
  }
}
