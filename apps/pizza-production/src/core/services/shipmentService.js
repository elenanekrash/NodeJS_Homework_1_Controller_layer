export class ShipmentService {
  async registerShipment(targetWarehouse, ingredients) {
    // В Задании 2 здесь будет вызов реальных стратегий, которые
    // в случае нарушений будут делать: throw new BadRequestError('Склад закрыт')
    return {
      processedWarehouse: targetWarehouse,
      totalIngredientsReceived: ingredients.length,
      timestamp: new Date().toISOString()
    };
  }
}
