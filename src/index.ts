import http from "http";
import { CronJob } from "cron";
import bodyParser from "body-parser";
import cors from "cors";
import express from "express";
import { PORT } from "./config/config";
import { connectDb  } from "./config";
import routes from "./route";

// export const server = http.createServer((req, res) => {
//   res.writeHead(200, { "Content-Type": "application/json" });
//   res.end(
//     JSON.stringify({
//       data: "It Works!",
//     }),
//   );
// });

await connectDb();
const app = express();

// Set up Cross-Origin Resource Sharing (CORS) options
app.use(cors());

// Parse incoming JSON requests using body-parser
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));
app.use(bodyParser.json({ limit: "50mb" }));
app.use(bodyParser.urlencoded({ limit: "50mb", extended: true }));

app.use("/api", routes);
// Run the `summaryRaid` function every 3 minutes
// monitorTweet.start();

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}/`);
});


