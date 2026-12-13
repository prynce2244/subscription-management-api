
const swaggerJsdoc = require("swagger-jsdoc");
const path = require("path");

const options = {
  definition: {
    openapi: "3.0.0",

    info: {
      title: "Subscription Management API",
      version: "1.0.0",
      description:
        "API documentation for the Subscription Management System. This API supports user authentication, subscription plans, subscriptions, renewals and cancellations."
    },

    servers: [
      {
        url: "http://localhost:5000",
        description: "Local development server"
      }
    ],

    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
          description: "Enter your JWT access token."
        }
      }
    }
  },

  apis: [
  path.join(__dirname, "../routes/*.js").replace(/\\/g, "/")
]
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
