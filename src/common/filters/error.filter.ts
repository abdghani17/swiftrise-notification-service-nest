import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  BadRequestException,
} from '@nestjs/common';
import { Response } from 'express';
import { WebResponseDto } from '../dto/web-response.dto';

@Catch(HttpException)
export class ErrorFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();

    if (exception instanceof BadRequestException) {
      const exceptionResponse = exception.getResponse();

      if (
        typeof exceptionResponse === 'object' &&
        exceptionResponse !== null &&
        'errors' in exceptionResponse
      ) {
        const responseObj = exceptionResponse as {
          message: string | string[];
          errors?: Record<string, string>[] | Record<string, string>;
        };

        if (responseObj.errors) {
          // If errors is already an array, use it directly
          // If errors is an object, convert to array
          const errorsArray = Array.isArray(responseObj.errors)
            ? responseObj.errors
            : Object.entries(responseObj.errors).map(([field, msg]) => ({
                [field]: msg,
              }));

          response.status(400).json(
            new WebResponseDto({
              message:
                typeof responseObj.message === 'string'
                  ? responseObj.message
                  : 'Validation failed. Please check your input and try again.',
              errors: errorsArray,
            }),
          );
          return;
        }
      }
    }

    const res = exception.getResponse();
    let message: string;

    if (typeof res === 'string') {
      message = res;
    } else if (typeof res === 'object' && res !== null && 'message' in res) {
      const resObj = res as { message: string | string[] };
      message = Array.isArray(resObj.message)
        ? resObj.message[0]
        : (resObj.message ?? 'An error occurred');
    } else {
      message = 'An error occurred';
    }

    response.status(exception.getStatus()).json(
      new WebResponseDto({
        message,
        errors: [],
      }),
    );
  }
}
