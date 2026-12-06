import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  DB_CLIENT: z.string(),
  DB_PATH: z.string(),
  QRCODE_REDIRECT_URL: z.string()
})

const env = envSchema.parse(process.env);

export default env;