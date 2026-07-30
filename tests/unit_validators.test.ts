import { describe, it, expect } from 'vitest';
import { RequestValidator } from '../server/validators';
import { ValidationError } from '../server/errors';

describe('RequestValidator Unit Tests', () => {
  describe('sanitizeHtml', () => {
    it('should escape HTML characters to prevent XSS injection', () => {
      const dangerousInput = '<script>alert("xss")</script>';
      const sanitized = RequestValidator.sanitizeHtml(dangerousInput);
      expect(sanitized).toBe('&lt;script&gt;alert(&quot;xss&quot;)&lt;&#x2F;script&gt;');
    });

    it('should sanitize single quotes and slashes', () => {
      const input = "admin' OR '1'='1 /";
      const sanitized = RequestValidator.sanitizeHtml(input);
      expect(sanitized).toBe('admin&#x27; OR &#x27;1&#x27;=&#x27;1 &#x2F;');
    });
  });

  describe('validateString', () => {
    it('should accept valid string within length limits', () => {
      const result = RequestValidator.validateString('  Hello World  ', 'title', {
        minLength: 2,
        maxLength: 20
      });
      expect(result).toBe('Hello World');
    });

    it('should throw ValidationError if required string is missing', () => {
      expect(() => {
        RequestValidator.validateString('', 'title', { required: true });
      }).toThrow(ValidationError);
    });

    it('should throw ValidationError if length is below minLength', () => {
      expect(() => {
        RequestValidator.validateString('a', 'title', { minLength: 3 });
      }).toThrow(ValidationError);
    });

    it('should throw ValidationError if length exceeds maxLength', () => {
      expect(() => {
        RequestValidator.validateString('abcdefghij', 'title', { maxLength: 5 });
      }).toThrow(ValidationError);
    });

    it('should sanitize output when sanitize flag is true', () => {
      const result = RequestValidator.validateString('<img src=x onerror=alert(1)>', 'comment', {
        sanitize: true
      });
      expect(result).toBe('&lt;img src=x onerror=alert(1)&gt;');
    });
  });

  describe('validateUrl', () => {
    it('should allow valid http and https URLs', () => {
      expect(RequestValidator.validateUrl('https://example.com/video.mp4', 'videoUrl')).toBe('https://example.com/video.mp4');
      expect(RequestValidator.validateUrl('http://localhost:3000/api', 'apiUrl')).toBe('http://localhost:3000/api');
    });

    it('should reject non-http protocols like javascript: or data:', () => {
      expect(() => {
        RequestValidator.validateUrl('javascript:alert(1)', 'url');
      }).toThrow(ValidationError);

      expect(() => {
        RequestValidator.validateUrl('data:text/html,<script>alert(1)</script>', 'url');
      }).toThrow(ValidationError);
    });

    it('should throw ValidationError for malformed URLs', () => {
      expect(() => {
        RequestValidator.validateUrl('invalid-url-format', 'url');
      }).toThrow(ValidationError);
    });
  });

  describe('validateEnum', () => {
    const allowed = ['tiktok', 'reels', 'shorts'] as const;

    it('should accept allowed enum values', () => {
      expect(RequestValidator.validateEnum('tiktok', allowed, 'platform')).toBe('tiktok');
    });

    it('should throw ValidationError for unallowed enum values', () => {
      expect(() => {
        RequestValidator.validateEnum('myspace', allowed, 'platform');
      }).toThrow(ValidationError);
    });
  });
});
