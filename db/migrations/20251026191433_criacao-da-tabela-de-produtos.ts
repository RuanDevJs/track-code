import type { Knex } from "knex";


export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("product", (table) => {
    table.uuid("id").notNullable().unique();
    table.uuid("producer_id").notNullable();
    table.foreign("producer_id").references("producer.id");
    table.text("name").notNullable();
    table.text("codebar").notNullable().unique();
    table.decimal("price", 10, 2).notNullable();
    table.timestamp("created_at").notNullable().defaultTo(knex.fn.now())
  })
}


export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTable("product");
}

