import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  DB_CLIENT: z.string().default("sqlite3"),
  DB_PATH: z.string().default("./db/app.db"),
  QRCODE_REDIRECT_URL: z.string().default("http://localhost:3000"),
});

const env = envSchema.parse(process.env);

export default env;