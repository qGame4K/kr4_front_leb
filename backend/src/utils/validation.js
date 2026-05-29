class HttpError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

function ensureObject(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new HttpError(400, "Request body must be a JSON object");
  }
}

function normalizeString(value, field, maxLength) {
  if (typeof value !== "string") {
    throw new HttpError(400, `${field} must be a string`);
  }

  const normalized = value.trim();
  if (!normalized) {
    throw new HttpError(400, `${field} is required`);
  }

  if (normalized.length > maxLength) {
    throw new HttpError(400, `${field} must be shorter than ${maxLength} characters`);
  }

  return normalized;
}

function normalizeAge(value) {
  const age = Number(value);

  if (!Number.isInteger(age) || age < 0 || age > 150) {
    throw new HttpError(400, "age must be an integer from 0 to 150");
  }

  return age;
}

function normalizePrice(value) {
  const price = Number(value);

  if (!Number.isFinite(price) || price < 0) {
    throw new HttpError(400, "price must be a non-negative number");
  }

  return Number(price.toFixed(2));
}

function parseId(value) {
  const id = Number(value);

  if (!Number.isInteger(id) || id <= 0) {
    throw new HttpError(400, "id must be a positive integer");
  }

  return id;
}

function validateUserCreate(body) {
  ensureObject(body);

  return {
    first_name: normalizeString(body.first_name, "first_name", 100),
    last_name: normalizeString(body.last_name, "last_name", 100),
    age: normalizeAge(body.age)
  };
}

function validateUserPatch(body) {
  ensureObject(body);

  const data = {};
  if (Object.prototype.hasOwnProperty.call(body, "first_name")) {
    data.first_name = normalizeString(body.first_name, "first_name", 100);
  }

  if (Object.prototype.hasOwnProperty.call(body, "last_name")) {
    data.last_name = normalizeString(body.last_name, "last_name", 100);
  }

  if (Object.prototype.hasOwnProperty.call(body, "age")) {
    data.age = normalizeAge(body.age);
  }

  if (!Object.keys(data).length) {
    throw new HttpError(400, "At least one user field must be provided");
  }

  return data;
}

function validateProductCreate(body) {
  ensureObject(body);

  return {
    name: normalizeString(body.name, "name", 150),
    price: normalizePrice(body.price),
    description: typeof body.description === "string" ? body.description.trim() : ""
  };
}

function validateProductPatch(body) {
  ensureObject(body);

  const data = {};
  if (Object.prototype.hasOwnProperty.call(body, "name")) {
    data.name = normalizeString(body.name, "name", 150);
  }

  if (Object.prototype.hasOwnProperty.call(body, "price")) {
    data.price = normalizePrice(body.price);
  }

  if (Object.prototype.hasOwnProperty.call(body, "description")) {
    if (typeof body.description !== "string") {
      throw new HttpError(400, "description must be a string");
    }

    data.description = body.description.trim();
  }

  if (!Object.keys(data).length) {
    throw new HttpError(400, "At least one product field must be provided");
  }

  return data;
}

module.exports = {
  HttpError,
  parseId,
  validateUserCreate,
  validateUserPatch,
  validateProductCreate,
  validateProductPatch
};

