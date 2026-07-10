import Fastify from 'fastify';
import { serializerCompiler, validatorCompiler } from 'fastify-type-provider-zod';
import { healthRoutes } from './routes/health.js';
import { stockRoutes } from './routes/stock.js';

export const app = Fastify({ logger: false });

app.setValidatorCompiler(validatorCompiler);
app.setSerializerCompiler(serializerCompiler);

// ПРОДВИНУТЫЙ ИНСТРУМЕНТ: Глобальный обработчик ошибок (Global Error Handler)
app.setErrorHandler((error, request, reply) => {
  // 1. Обработка ошибок валидации Zod (fastify-type-provider-zod)
  if (error.validation) {
    return reply.status(400).send({
      status: 'fail',
      message: 'Ошибка валидации входящих данных',
      errors: error.validation
    });
  }

  // 2. Обработка наших кастомных ошибок (AppError, BadRequestError)
  if (error.statusCode) {
    return reply.status(error.statusCode).send({
      status: error.status,
      message: error.message
    });
  }

  // 3. Обработка непредвиденных системных сбоев (500 Internal Server Error)
  app.log.error(error); // Логируем системную ошибку для дебага
  return reply.status(500).send({
    status: 'error',
    message: 'Внутренняя ошибка сервера'
  });
});

// Регистрация слоев контроллеров
app.register(healthRoutes);
app.register(stockRoutes);

if (process.argv === import.meta.filename) {
  const start = async () => {
    try {
      await app.listen({ port: 3000, host: '0.0.0.0' });
      console.log('🚀 [Advanced] Pizza Production Service запущен на порту 3000');
    } catch (err) {
      process.exit(1);
    }
  };
  start();
}
