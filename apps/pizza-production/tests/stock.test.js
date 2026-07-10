import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { app } from '../src/app.js';

describe('Advanced Stock Controller Tests', () => {
  beforeAll(async () => {
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it('должен вернуть 200 и структурированный JSON при отправке верных данных', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/stock/shipments',
      payload: {
        targetWarehouse: 'North-Hub',
        ingredients: [{ id: 'cheese', units: 100 }]
      }
    });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.body);
    expect(body.status).toBe('success');
    expect(body.data.processedWarehouse).toBe('North-Hub');
  });

  it('должен перехватить ошибку Zod через глобальный обработчик и вернуть структурированный 400', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/stock/shipments',
      payload: {
        targetWarehouse: '', // Ошибка: пустая строка
        ingredients: []     // Ошибка: пустой массив
      }
    });

    expect(response.statusCode).toBe(400);
    const body = JSON.parse(response.body);
    expect(body.status).toBe('fail');
    expect(body.message).toContain('Ошибка валидации');
    expect(body.errors).toBeDefined(); // Проверяем, что массив ошибок Zod прикрепился к ответу
  });
});
