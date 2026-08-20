import supertest from "supertest";
import { app } from "./app";

describe("Server", function () {
  const request = supertest(app);

  it("should get /", async () => {
    const res = await request.get("/");

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ data: "It Works!" });
  });
});
