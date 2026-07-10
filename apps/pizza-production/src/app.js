import Fastify from 'fastify';
import 'dotenv/config';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { serializerCompiler, validatorCompiler, ResponseValidationError } from 'fastify-type-provider-zod';
import { ZodError } from 'zod';

export const app = Fastify({ logger: false });

// Инициализация пула СУБД с заглушкой для тестов
const connectionString = process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/pizza_db';
const queryClient = postgres(connectionString, { max: 1 });
export const db = drizzle(queryClient);

import { ShipmentRepository } from './db/repository.js';
import { ShipmentService } from './core/services/shipmentService.js';

export const shipmentRepository = new ShipmentRepository(db);
export const shipmentService = new ShipmentService(shipmentRepository, db);

app.setValidatorCompiler(validatorCompiler);
app.setSerializerCompiler(serializerCompiler);

// Глобальный обработчик ошибок
app.setErrorHandler((error, request, reply) => {
  console.error('⚠️ Произошла ошибка:', error);

  if (error.code === 'FST_ERR_VALIDATION' || error instanceof ZodError) {
    return reply.status(400).send({
      status: 'fail',
      message: 'Ошибка валидации',
      errors: error.validation || error.errors,
    });
  }

  if (error instanceof ResponseValidationError) {
    return reply.status(500).send({
      status: 'error',
      message: 'Ошибка валидации ответа сервера',
      errors: error.details,
    });
  }

  return reply.status(500).send({
    status: 'error',
    message: error.message || 'Внутренняя ошибка сервера',
  });
});

// Регистрируем сервис как декоратор, чтобы роуты брали его отсюда, а не через прямой импорт из app.js!
app.decorate('shipmentService', shipmentService);

import { healthRoutes } from './routes/health.js';
import { stockRoutes } from './routes/stock.js';

app.register(healthRoutes);
app.register(stockRoutes);

if (process.argv === import.meta.filename) {
  const start = async () => {
    try {
      await app.listen({ port: 3000, host: '0.0.0.0' });
      console.log('🚀 [Advanced] Сервер успешно запущен c пулом локальной СУБД PostgreSQL');
    } catch (err) {
      process.exit(1);
    }
  };
  start();
}
