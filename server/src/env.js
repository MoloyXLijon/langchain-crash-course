import { loadEnvFile } from "node:process";

// Resolve from this file so startup works from either the root or server folder.
// Existing environment variables win, followed by server/.env, then root .env.
for (const file of [
  new URL("../.env", import.meta.url),
  new URL("../../.env", import.meta.url),
]) {
  try {
    loadEnvFile(file);
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
}

export function requireEnv(name) {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(
      `Missing ${name}. Set it in server/.env or the project root .env, then restart the server. See server/.env.example.`,
    );
  }
  return value;
}
