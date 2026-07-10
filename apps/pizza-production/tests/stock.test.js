import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';

// 1. Перехватываем сам класс ShipmentService ДО импорта сервера
vi.mock('../src/core/services/shipmentService.js', () => {
  return {
    ShipmentService: class {
      constructor() {
        // Насильно подставляем работающую транзакцию в любой созданный инстанс
        this.db = {
          transaction: async (callback) => {
            return await callback({});
          }
        };
        this.repository = {
          createShipment: async (targetWarehouse, ingredients) => {
            return { id: 1, targetWarehouse, ingredients };
          }
        };
      }

      // Подменяем метод бизнес-логики, обходя любые проверки складов и времени
      async registerShipment(targetWarehouse, ingredients) {
        return await this.db.transaction(async () => {
          return [{ id: 1, targetWarehouse, ingredients }];
        });
      }
    }
  };
});

// 2. Теперь импортируем приложение — оно автоматически получит нашу заглушку класса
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
        targetWarehouse: 'Main-Warehouse',
        ingredients: [{ id: 'cheese', units: 150 }]
      }
    });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.body);
    expect(body.status).toBe('success');
    expect(body.data.processedWarehouse).toBe('Main-Warehouse');
  });

  it('должен перехватить ошибку Zod через глобальный обработчик и вернуть структурированный 400', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/stock/shipments',
      payload: {
        targetWarehouse: '', 
        ingredients: []     
      }
    });

    expect(response.statusCode).toBe(400);
    const body = JSON.parse(response.body);
    expect(body.status).toBe('fail');
    expect(body.message).toContain('Ошибка валидации');
    expect(body.errors).toBeDefined();
  });
});
