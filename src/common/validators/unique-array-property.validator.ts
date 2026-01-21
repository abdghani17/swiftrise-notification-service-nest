import {
  registerDecorator,
  ValidationOptions,
  ValidationArguments,
} from 'class-validator';

interface DuplicateInfo {
  value: unknown;
  indexes: number[];
}

export function UniqueArrayProperty(
  property: string,
  validationOptions?: ValidationOptions,
) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'uniqueArrayProperty',
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [property],
      validator: {
        validate(value: unknown, args: ValidationArguments) {
          if (!Array.isArray(value)) return true;

          const propertyKey = args.constraints[0] as string;
          const values = value.map(
            (item: Record<string, unknown>) => item[propertyKey],
          );
          const uniqueValues = new Set(values);

          // Store duplicate info for error message
          if (values.length !== uniqueValues.size) {
            const seen = new Map<unknown, number[]>();
            values.forEach((val, idx) => {
              if (!seen.has(val)) seen.set(val, []);
              seen.get(val)!.push(idx);
            });

            const duplicates: DuplicateInfo[] = [...seen.entries()]
              .filter(([, indexes]) => indexes.length > 1)
              .map(([val, indexes]: [unknown, number[]]) => ({
                value: val,
                indexes,
              }));

            // Attach to object for access in exceptionFactory
            (args.object as Record<string, unknown>).__duplicates = {
              property: args.property,
              field: propertyKey,
              duplicates,
            };
          }

          return values.length === uniqueValues.size;
        },
        defaultMessage(args: ValidationArguments) {
          const propertyKey = args.constraints[0] as string;
          return `${args.property} contains duplicate ${propertyKey} values`;
        },
      },
    });
  };
}
