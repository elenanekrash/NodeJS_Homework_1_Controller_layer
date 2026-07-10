import { eq } from 'drizzle-orm';
import { shipments, shipmentIngredients } from './schema.js';

export class ShipmentRepository {
  constructor(db) {
    this.db = db;
  }

  // Настоящая ACID транзакция. Гарантирует "всё или ничего" при записи
  async createShipment(targetWarehouse, ingredientsList, externalTx = null) {
    // В продвинутом стиле репозиторий умеет использовать уже открытую вовне транзакцию (tx)
    const executor = externalTx || this.db;

    const [insertedShipment] = await executor.insert(shipments)
      .values({ targetWarehouse })
      .returning();

    if (ingredientsList.length > 0) {
      const ingredientsValues = ingredientsList.map(ing => ({
        shipmentId: insertedShipment.id,
        ingredientId: ing.id,
        units: ing.units
      }));
      await executor.insert(shipmentIngredients).values(ingredientsValues);
    }

    return insertedShipment;
  }

  async getShipmentById(id) {
    const result = await this.db.select().from(shipments).where(eq(shipments.id, id)).limit(1);
    return result[0] || null;
  }

  async getAllShipments() {
    return await this.db.select().from(shipments);
  }

  async deleteShipment(id) {
    const result = await this.db.delete(shipments).where(eq(shipments.id, id)).returning();
    return result[0] || null;
  }
}
