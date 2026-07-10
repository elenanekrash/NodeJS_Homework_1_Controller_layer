// Базовый класс для всех контролируемых ошибок приложения
export class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    Error.captureStackTrace(this, this.constructor);
  }
}

// Ошибка 400 Bad Request
export class BadRequestError extends AppError {
  constructor(message = 'Неверный запрос или невалидные данные') {
    super(message, 400);
  }
}
