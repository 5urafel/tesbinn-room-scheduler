import express from "express";
import cors from "cors";
import helmet from "helmet";
import routes from "./routes.js";
import { notFound, errorHandler } from "./middlewares/error.middleware";

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

app.use("/api", routes);

app.use(notFound);
app.use(errorHandler);

export default app;
