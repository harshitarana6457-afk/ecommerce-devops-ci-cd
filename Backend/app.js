const express = require("express");
const app = express();
const db = require("./database");
const cors = require("cors");

const PORT = 5001;

app.use(cors({
  origin: "http://localhost:8080"
}));

app.use(express.json());
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({
      status: "error",
      message: "Invalid JSON format"
    });
  }

  next(err);
});

// Health API
app.get("/health", (req, res) => {
  db.get("SELECT 1 AS database_status", [], (err, result) => {
    if (err || !result) {
      return res.status(503).json({
        status: "error",
        application: "running",
        database: "unhealthy"
      });
    }

    res.status(200).json({
      status: "success",
      application: "healthy",
      database: "healthy",
      message: "E-Commerce backend is healthy"
    });
  });
});

// Liveness check
app.get("/health/live", (req, res) => {
  res.status(200).json({
    status: "success",
    application: "alive",
    message: "Application is running"
  });
});

// Readiness check
app.get("/health/ready", (req, res) => {
  db.get("SELECT 1 AS database_status", [], (err, result) => {
    if (err || !result) {
      return res.status(503).json({
        status: "error",
        readiness: "not_ready",
        database: "unhealthy"
      });
    }

    res.status(200).json({
      status: "success",
      readiness: "ready",
      database: "healthy"
    });
  });
});

// Get all products
app.get("/products", (req, res) => {
  db.all("SELECT * FROM products ORDER BY id ASC", [], (err, products) => {
    if (err) {
      return res.status(500).json({
        status: "error",
        message: "Could not fetch products"
      });
    }

    res.status(200).json({
      status: "success",
      data: products
    });
  });
});

// Get product by ID
app.get("/products/:id", (req, res) => {
  const productId = Number(req.params.id);

  if (!Number.isInteger(productId) || productId <= 0) {
    return res.status(400).json({
      status: "error",
      message: "Invalid product ID"
    });
  }

  db.get(
    "SELECT * FROM products WHERE id = ?",
    [productId],
    (err, product) => {
      if (err) {
        return res.status(500).json({
          status: "error",
          message: "Could not fetch product"
        });
      }

      if (!product) {
        return res.status(404).json({
          status: "error",
          message: "Product not found"
        });
      }

      res.status(200).json({
        status: "success",
        data: product
      });
    }
  );
});

// Create product
app.post("/products", (req, res) => {
  const { name, price, category } = req.body || {};

  if (
    typeof name !== "string" ||
    !name.trim() ||
    !Number.isFinite(price) ||
    price <= 0 ||
    typeof category !== "string" ||
    !category.trim()
  ) {
    return res.status(400).json({
      status: "error",
      message: "Valid name, price and category are required"
    });
  }

  db.run(
    "INSERT INTO products (name, price, category) VALUES (?, ?, ?)",
    [name.trim(), price, category.trim()],
    function (err) {
      if (err) {
        return res.status(500).json({
          status: "error",
          message: "Could not create product"
        });
      }

      res.status(201).json({
        status: "success",
        message: "Product created successfully",
        data: {
          id: this.lastID,
          name: name.trim(),
          price,
          category: category.trim()
        }
      });
    }
  );
});

// Update product
app.put("/products/:id", (req, res) => {
  const productId = Number(req.params.id);
  const { name, price, category } = req.body || {};

  if (!Number.isInteger(productId) || productId <= 0) {
    return res.status(400).json({
      status: "error",
      message: "Invalid product ID"
    });
  }

  if (
    typeof name !== "string" ||
    !name.trim() ||
    !Number.isFinite(price) ||
    price <= 0 ||
    typeof category !== "string" ||
    !category.trim()
  ) {
    return res.status(400).json({
      status: "error",
      message: "Valid name, price and category are required"
    });
  }

  db.run(
    "UPDATE products SET name = ?, price = ?, category = ? WHERE id = ?",
    [name.trim(), price, category.trim(), productId],
    function (err) {
      if (err) {
        return res.status(500).json({
          status: "error",
          message: "Could not update product"
        });
      }

      if (this.changes === 0) {
        return res.status(404).json({
          status: "error",
          message: "Product not found"
        });
      }

      res.status(200).json({
        status: "success",
        message: "Product updated successfully"
      });
    }
  );
});

// Delete product
app.delete("/products/:id", (req, res) => {
  const productId = Number(req.params.id);

  if (!Number.isInteger(productId) || productId <= 0) {
    return res.status(400).json({
      status: "error",
      message: "Invalid product ID"
    });
  }

  db.run(
    "DELETE FROM products WHERE id = ?",
    [productId],
    function (err) {
      if (err) {
        return res.status(500).json({
          status: "error",
          message: "Could not delete product"
        });
      }

      if (this.changes === 0) {
        return res.status(404).json({
          status: "error",
          message: "Product not found"
        });
      }

      res.status(200).json({
        status: "success",
        message: "Product deleted successfully"
      });
    }
  );
});


// Handle unknown API routes
app.use((req, res) => {
  res.status(404).json({
    status: "error",
    message: "API route not found"
  });
});


// Centralized error handler
app.use((err, req, res, next) => {
  console.error("Unexpected server error:", err.message);

  res.status(500).json({
    status: "error",
    message: "Internal server error"
  });
});

// Start server
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

module.exports = app;