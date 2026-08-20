import { connectDb } from "./config/database";
import { PORT } from "./config/config";
import { app } from "./app";

await connectDb();

export const server = app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}/`);
});

export { app };
