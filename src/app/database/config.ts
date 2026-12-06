import fs from "fs";
import path from "path";
import env from "@/services/env";
import { Knex, knex as setupKnex } from "knex";

const dbDirectory = path.dirname(env.DB_PATH);
if (dbDirectory && dbDirectory !== ".") {
  fs.mkdirSync(dbDirectory, { recursive: true });
}

export const config: Knex.Config = {
  client: env.DB_CLIENT!,
  connection: {
    filename: env.DB_PATH!,
  },
  useNullAsDefault: true,
  migrations: {
    extension: "ts",
    directory: "./db/migrations",
  },
};

export const knex = setupKnex(config);
