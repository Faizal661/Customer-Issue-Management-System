export const enum HttpResCode {
  OK = 200,
  CREATED = 201,

  MOVED_PERMANENTLY = 301,
  FOUND = 302,
  NOT_MODIFIED = 304,
  TEMPORARY_REDIRECT = 307,
  PERMANENT_REDIRECT = 308,

  BAD_REQUEST = 400,
  UNAUTHORIZED = 401,
  FORBIDDEN = 403,
  NOT_FOUND = 404,
  CONFLICT = 409,
  TOO_MANY_REQUESTS = 429,

  INTERNAL_SERVER_ERROR = 500,
  BAD_GATEWAY = 502,
  SERVICE_UNAVAILABLE = 503,
  GATEWAY_TIMEOUT = 504,
}

export const enum HttpResMsg {
  SUCCESS = "Operation successful",

  USER_CREATED = "User registered successfully",
  USER_NOT_FOUND = "User not found",

  BAD_REQUEST = "Bad request",
  UNAUTHORIZED = "Not authorized, please login",
  FORBIDDEN = "Access forbidden",
  NOT_FOUND = "Resource not found",
  CONFLICT = "Conflict",
  TOO_MANY_REQUESTS = "Too manny requests",

  INTERNAL_SERVER_ERROR = "Internal server error",

  SERVER_CONNECTION = `Server connection   ✅`,
  SERVER_CONNECTION_ERROR = `Server connection   ❌`,

  DATABASE_CONNECTION = "Database connection ✅",
  DATABASE_CONNECTION_ERROR = "Error connecting to the database: ",

  REDIS_CONNECTION = "Redis Connection    ✅",
  REDIS_CLIENT_ERROR = "Redis Client Error:❌",

  ROUTE_NOT_FOUND = `Server End Point Not Found`,

  INVALID_CREDENTIALS = "Invalid email or password",
  EMAIL_CONFLICT = "User already exists with this email",

  NO_ACCESS_TOKEN = "Access denied. No token provided.",
  INVALID_ACCESS_TOKEN = "Token invalidated. Please login again.",
}
