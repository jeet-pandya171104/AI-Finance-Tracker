// server/src/middleware/validate.middleware.js
import { ApiError } from '../utils/ApiError.js';

/**
 * validate({ body: schemaA, query: schemaB, params: schemaC })
 * Replaces body/params with validated values. Express 5 exposes query as
 * a getter, so its validated value is stored separately on `req.validatedQuery`.
 */
export const validate = (schemas) => (req, _res, next) => {
  const errors = [];

  for (const key of ['body', 'query', 'params']) {
    if (!schemas[key]) continue;

    const { value, error } = schemas[key].validate(req[key], {
      abortEarly: false,
      stripUnknown: true,
      convert: true,
    });

    if (error) {
      errors.push(
        ...error.details.map((d) => ({
          field: `${key}.${d.path.join('.')}`,
          message: d.message,
        }))
      );
    } else {
      if (key === 'query') {
        req.validatedQuery = value;
      } else {
        req[key] = value;
      }
    }
  }

  if (errors.length) {
    return next(ApiError.badRequest('Validation failed', errors));
  }
  next();
};