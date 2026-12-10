import { Pool, types } from "pg";
import { config } from "../config";

types.setTypeParser(1082, (value) => value);

export const pool = new Pool({ connectionString: config.databaseUrl });
