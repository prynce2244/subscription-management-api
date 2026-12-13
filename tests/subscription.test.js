
process.env.JWT_SECRET = "jest-test-secret-do-not-use-in-production";

jest.mock("../models/User", () => ({
  findById: jest.fn()
}));

jest.mock("../models/Subscription", () => ({
  find: jest.fn()
}));

const User = require("../models/User");
const Subscription = require("../models/Subscription");
const jwt = require("jsonwebtoken");
const request = require("supertest");
const app = require("../app");

describe("Subscription API", () => {
  test("GET /api/subscriptions/my should reject requests without a token", async () => {
    const response = await request(app)
      .get("/api/subscriptions/my");

    expect(response.statusCode).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe(
      "Access denied. Please log in."
    );
  });


  test("GET /api/subscriptions should reject a normal user", async () => {
    User.findById.mockResolvedValue({
      _id: "507f1f77bcf86cd799439011",
      fullName: "Test User",
      email: "testuser@example.com",
      role: "user"
    });

    const token = jwt.sign(
      { id: "507f1f77bcf86cd799439011", role: "user" },
      process.env.JWT_SECRET
    );

    const response = await request(app)
      .get("/api/subscriptions")
      .set("Authorization", `Bearer ${token}`);

    expect(response.statusCode).toBe(403);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe(
      "Access denied. Admin privileges required."
    );
  });


  test("GET /api/subscriptions should reject requests without an admin token", async () => {
    const response = await request(app)
      .get("/api/subscriptions");

    expect(response.statusCode).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe(
      "Access denied. Please log in."
    );
  });

  
test("GET /api/subscriptions should allow an admin user", async () => {
  User.findById.mockResolvedValue({
    _id: "507f1f77bcf86cd799439012",
    fullName: "Test Admin",
    email: "testadmin@example.com",
    role: "admin"
  });

  // Mock the subscriptions database query
  const mockQuery = {
  populate: jest.fn().mockReturnThis(),
  sort: jest.fn().mockReturnThis(),
  then: (resolve, reject) => Promise.resolve([]).then(resolve, reject)
};

  Subscription.find.mockReturnValue(mockQuery);

  const token = jwt.sign(
    { id: "507f1f77bcf86cd799439012", role: "admin" },
    process.env.JWT_SECRET
  );

  const response = await request(app)
    .get("/api/subscriptions")
    .set("Authorization", `Bearer ${token}`);

  expect(response.statusCode).toBe(200);
  expect(response.body.success).toBe(true);
});


});
