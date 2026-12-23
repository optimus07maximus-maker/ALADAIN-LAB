import { createApp } from "./app.js";
import { env } from "./config/env.js";
import pino from "pino";

const logger = pino();

const app = createApp();
app.listen(env.PORT, () => {
  logger.info({ port: env.PORT }, "ALADAIN LAB API started");
});
