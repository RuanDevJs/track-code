import { Knex, knex as setupKnex } from "knex";

export const config: Knex.Config = {
  client: process.env.DB_CLIENT!,
  connection: {
    filename: process.env.DB_PATH!,
  },
  useNullAsDefault: true,
  migrations: {
    extension: "ts",
    directory: "./db/migrations",
  },
};

export const knex = setupKnex(config);
