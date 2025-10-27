import type { Knex } from "knex";


export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("sales", (table) => {
    table.uuid("id").unique().notNullable();
    table.uuid("product_id").notNullable();
    table.foreign("product_id").references("product.id");
    table.uuid("producer_id").notNullable();
    table.foreign("producer_id").references("producer.id");
    table.text("region").notNullable();
    table.text("super_market").notNullable();
    table.decimal("price", 10, 2).notNullable();
    table.decimal("quantity", 10, 2).notNullable();
    table.timestamp("created_at").notNullable().defaultTo(knex.fn.now());
  })
}


export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTable("sales");
}

