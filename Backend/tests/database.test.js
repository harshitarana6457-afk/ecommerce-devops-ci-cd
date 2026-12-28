const request = require("supertest");
const app = require("../app");

describe("API Tests", () => {

  // Test 1
  test("GET /health should return healthy status", async () => {
    const response = await request(app).get("/health");

    expect(response.status).toBe(200);
    expect(response.body.status).toBe("success");
    expect(response.body.application).toBe("healthy");
    expect(response.body.database).toBe("healthy");
  });

  // Test 2
  test("GET /health/live should return alive status", async () => {
    const response = await request(app).get("/health/live");

    expect(response.status).toBe(200);
    expect(response.body.status).toBe("success");
    expect(response.body.application).toBe("alive");
  });

  // Test 3
  test("GET /health/ready should return ready status", async () => {
    const response = await request(app).get("/health/ready");

    expect(response.status).toBe(200);
    expect(response.body.status).toBe("success");
    expect(response.body.readiness).toBe("ready");
    expect(response.body.database).toBe("healthy");
  });

  // Test 4
  test("GET /products should return all products", async () => {
    const response = await request(app).get("/products");

    expect(response.status).toBe(200);
    expect(response.body.status).toBe("success");
    expect(Array.isArray(response.body.data)).toBe(true);
  });

  // Test 5
  test("POST /products should create a new product", async () => {
    const response = await request(app)
      .post("/products")
      .send({
        name: "Test Keyboard",
        price: 1500,
        category: "Electronics"
      });

    expect(response.status).toBe(201);
    expect(response.body.status).toBe("success");
    expect(response.body.data.name).toBe("Test Keyboard");
    expect(response.body.data.price).toBe(1500);
    expect(response.body.data.category).toBe("Electronics");
    expect(response.body.data.id).toBeDefined();
  });

  // Test 6
  test("PUT /products/:id should update an existing product", async () => {
    const createResponse = await request(app)
      .post("/products")
      .send({
        name: "Old Keyboard",
        price: 1000,
        category: "Electronics"
      });

    const productId = createResponse.body.data.id;

    const updateResponse = await request(app)
      .put(`/products/${productId}`)
      .send({
        name: "Updated Keyboard",
        price: 2000,
        category: "Electronics"
      });

    expect(updateResponse.status).toBe(200);
    expect(updateResponse.body.status).toBe("success");
  });

  // Test 7
  test("DELETE /products/:id should delete an existing product", async () => {
    const createResponse = await request(app)
      .post("/products")
      .send({
        name: "Delete Test Product",
        price: 500,
        category: "Testing"
      });

    const productId = createResponse.body.data.id;

    const deleteResponse = await request(app)
      .delete(`/products/${productId}`);

    expect(deleteResponse.status).toBe(200);
    expect(deleteResponse.body.status).toBe("success");

    const getResponse = await request(app).get(`/products/${productId}`);
    expect(getResponse.status).toBe(404);
  });

  // Test 8
  test("POST /products should reject a negative price", async () => {
    const response = await request(app)
      .post("/products")
      .send({
        name: "Invalid Product",
        price: -100,
        category: "Testing"
      });

    expect(response.status).toBe(400);
  });

  // Test 9
  test("POST /products should reject an empty product name", async () => {
    const response = await request(app)
      .post("/products")
      .send({
        name: "",
        price: 500,
        category: "Testing"
      });

    expect(response.status).toBe(400);
  });

  // Test 10
  test("POST /products should reject a missing category", async () => {
    const response = await request(app)
      .post("/products")
      .send({
        name: "Test Product",
        price: 500
      });

    expect(response.status).toBe(400);
  });

  // Test 11
  test("PUT /products should reject an invalid product ID", async () => {
    const response = await request(app)
      .put("/products/abc")
      .send({
        name: "Keyboard",
        price: 1500,
        category: "Electronics"
      });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe("Invalid product ID");
  });

  // Test 12
  test("DELETE /products should reject an invalid product ID", async () => {
    const response = await request(app)
      .delete("/products/abc");

    expect(response.status).toBe(400);
    expect(response.body.message).toBe("Invalid product ID");
  });

  // Test 13
  test("GET /products/:id should return 404 for a non-existing product", async () => {
    const response = await request(app).get("/products/999999");

    expect(response.status).toBe(404);
    expect(response.body.status).toBe("error");
    expect(response.body.message).toBe("Product not found");
  });

  // Test 14
  test("PUT /products/:id should reject an empty product name", async () => {
    const createResponse = await request(app)
      .post("/products")
      .send({
        name: "Test Mouse",
        price: 500,
        category: "Accessories"
      });

    const productId = createResponse.body.data.id;

    const response = await request(app)
      .put(`/products/${productId}`)
      .send({
        name: "",
        price: 500,
        category: "Accessories"
      });

    expect(response.status).toBe(400);
  });

  // Test 15
  test("PUT /products/:id should reject a missing category", async () => {
    const createResponse = await request(app)
      .post("/products")
      .send({
        name: "Test Monitor",
        price: 2500,
        category: "Electronics"
      });

    const productId = createResponse.body.data.id;

    const response = await request(app)
      .put(`/products/${productId}`)
      .send({
        name: "Test Monitor",
        price: 2500
      });

    expect(response.status).toBe(400);
  });

  // Test 16
  test("PUT /products/:id should reject a negative price", async () => {
    const createResponse = await request(app)
      .post("/products")
      .send({
        name: "Test Laptop",
        price: 5000,
        category: "Electronics"
      });

    const productId = createResponse.body.data.id;

    const response = await request(app)
      .put(`/products/${productId}`)
      .send({
        name: "Test Laptop",
        price: -100,
        category: "Electronics"
      });

    expect(response.status).toBe(400);
  });

  // Test 24
  test("POST /products should reject a name containing only spaces", async () => {
    const response = await request(app)
      .post("/products")
      .send({
        name: "   ",
        price: 500,
        category: "Testing"
      });

    expect(response.status).toBe(400);
    expect(response.body.status).toBe("error");
  });

  // Test 25
  test("POST /products should reject a price of zero", async () => {
    const response = await request(app)
      .post("/products")
      .send({
        name: "Test Product",
        price: 0,
        category: "Testing"
      });

    expect(response.status).toBe(400);
    expect(response.body.status).toBe("error");
  });

});