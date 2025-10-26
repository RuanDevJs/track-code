import type { Knex } from "knex";


export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("producer", (table) => {
    table.uuid("id").notNullable().unique();
    table.text("name").notNullable();
    table.text("email").notNullable().unique();
    table.timestamp("created_at").notNullable().defaultTo(knex.fn.now())
  })
}


export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTable("producer");
}

