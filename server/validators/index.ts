import { ValidationError } from '../errors';

export class RequestValidator {
  public static sanitizeHtml(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;')
      .replace(/\//g, '&#x2F;');
  }

  public static validateString(
    value: any, 
    fieldName: string, 
    options?: { minLength?: number; maxLength?: number; required?: boolean; sanitize?: boolean }
  ): string {
    const isRequired = options?.required ?? true;

    if (value === undefined || value === null || value === '') {
      if (isRequired) {
        throw new ValidationError(`${fieldName} is required.`);
      }
      return '';
    }

    if (typeof value !== 'string') {
      throw new ValidationError(`${fieldName} must be a string.`);
    }

    let trimmed = value.trim();

    if (options?.minLength && trimmed.length < options.minLength) {
      throw new ValidationError(`${fieldName} must be at least ${options.minLength} characters long.`);
    }

    if (options?.maxLength && trimmed.length > options.maxLength) {
      throw new ValidationError(`${fieldName} must not exceed ${options.maxLength} characters.`);
    }

    if (options?.sanitize) {
      trimmed = this.sanitizeHtml(trimmed);
    }

    return trimmed;
  }

  public static validateUrl(value: any, fieldName: string, isRequired: boolean = true): string {
    const str = this.validateString(value, fieldName, { required: isRequired });
    if (!str && !isRequired) return '';

    try {
      const parsedUrl = new URL(str);
      // Ensure only http and https protocols are allowed to prevent javascript: or data: injection
      if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
        throw new ValidationError(`${fieldName} must use a secure http/https protocol.`);
      }
      return str;
    } catch (e: any) {
      if (e instanceof ValidationError) throw e;
      throw new ValidationError(`${fieldName} must be a valid URL.`);
    }
  }

  public static validateEnum<T extends string>(value: any, allowedValues: readonly T[], fieldName: string): T {
    if (!allowedValues.includes(value)) {
      throw new ValidationError(`${fieldName} must be one of: ${allowedValues.join(', ')}.`);
    }
    return value as T;
  }
}

