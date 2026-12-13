
const request = require("supertest");
const app = require("../app");

describe("Subscription Management API", () => {
  test("GET /api/health should return API healthy status", async () => {
    const response = await request(app).get("/api/health");

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe("API is healthy");
    expect(response.body.data.status).toBe("OK");
  });

  test("GET / should return API running status", async () => {
    const response = await request(app).get("/");

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(
      "Subscription Management API is running"
    );
  });
});
