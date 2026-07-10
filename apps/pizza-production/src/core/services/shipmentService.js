import { warehouseStrategies } from '../strategies/warehouseStrategies.js';

export class ShipmentService {
  constructor(repository, db) {
    this.repository = repository;
    this.db = db; // Внедряем экземпляр Drizzle для управления транзакциями
  }

  async registerShipment(targetWarehouse, ingredients, forcedHourForTest = null) {
    const strategy = warehouseStrategies[targetWarehouse];
    if (!strategy) {
      throw new Error(`Склад '${targetWarehouse}' отсутствует в реестре конфигураций.`);
    }

    const totalUnits = ingredients.reduce((sum, ing) => sum + ing.units, 0);
    const currentHour = forcedHourForTest !== null ? forcedHourForTest : new Date().getHours();

    const needsSplitting = strategy.validate(totalUnits, currentHour);

    // ПРАВИЛО ADVANCED: Оборачиваем всю операцию сохранения в транзакцию базы данных
    return await this.db.transaction(async (tx) => {
      const savedShipments = [];

      if (needsSplitting) {
        let currentBatch = [];
        let currentBatchUnits = 0;

        for (const ingredient of ingredients) {
          let unitsLeft = ingredient.units;

          while (unitsLeft > 0) {
            const spaceInCurrentBatch = 1000 - currentBatchUnits;
            const unitsToTake = Math.min(unitsLeft, spaceInCurrentBatch);

            currentBatch.push({ id: ingredient.id, units: unitsToTake });
            currentBatchUnits += unitsToTake;
            unitsLeft -= unitsToTake;

            if (currentBatchUnits === 1000) {
              // Передаем контекст транзакции `tx` в репозиторий
              const shipment = await this.repository.createShipment(targetWarehouse, currentBatch, tx);
              savedShipments.push(shipment);
              currentBatch = [];
              currentBatchUnits = 0;
            }
          }
        }

        if (currentBatch.length > 0) {
          const shipment = await this.repository.createShipment(targetWarehouse, currentBatch, tx);
          savedShipments.push(shipment);
        }
      } else {
        const shipment = await this.repository.createShipment(targetWarehouse, ingredients, tx);
        savedShipments.push(shipment);
      }

      return savedShipments;
    });
  }
}
