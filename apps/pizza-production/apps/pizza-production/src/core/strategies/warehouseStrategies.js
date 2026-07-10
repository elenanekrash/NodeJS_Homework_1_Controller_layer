import { BadRequestError } from '../errors/appErrors.js';

class BaseWarehouseStrategy {
  constructor(name, startHour, endHour, minUnits, maxUnits) {
    this.name = name;
    this.startHour = startHour;
    this.endHour = endHour;
    this.minUnits = minUnits;
    this.maxUnits = maxUnits;
  }

  validate(totalUnits, currentHour) {
    // Выбрасываем специализированную кастомную ошибку
    if (currentHour < this.startHour || currentHour >= this.endHour) {
      throw new BadRequestError(`Склад ${this.name} закрыт. Часы работы: с ${this.startHour}:00 до ${this.endHour}:00`);
    }
    if (totalUnits < this.minUnits) {
      throw new BadRequestError(`Объем поставки ниже технологического минимума склада ${this.name} (${this.minUnits} ед.)`);
    }
    return totalUnits > this.maxUnits;
  }
}

export const warehouseStrategies = {
  'Main-Warehouse': new BaseWarehouseStrategy('Main-Warehouse', 8, 22, 100, 2000),
  'West-Warehouse': new BaseWarehouseStrategy('West-Warehouse', 6, 18, 50, 1500),
  'East-Warehouse': new BaseWarehouseStrategy('East-Warehouse', 9, 16, 200, 3000)
};
