import Fastify from 'fastify';
import 'dotenv/config';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { serializerCompiler, validatorCompiler } from 'fastify-type-provider-zod';

export const app = Fastify({ logger: false });

// Инициализация реального пула подключений к твоей локальной СУБД
const queryClient = postgres(process.env.DATABASE_URL);
export const db = drizzle(queryClient);

import { healthRoutes } from './routes/health.js';
import { stockRoutes } from './routes/stock.js';
import { ShipmentRepository } from './db/repository.js';
import { ShipmentService } from './core/services/shipmentService.js';

export const shipmentRepository = new ShipmentRepository(db);
// Передаем и репозиторий, и саму базу для транзакций
export const shipmentService = new ShipmentService(shipmentRepository, db);

app.setValidatorCompiler(validatorCompiler);
app.setSerializerCompiler(serializerCompiler);

app.decorate('shipmentService', shipmentService);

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
