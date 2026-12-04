
const config = require("./utils/config");
const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");

const blogsRouter = require("./controllers/blogs");
const usersRouter = require("./controllers/users");
const loginRouter = require("./controllers/login");
const middleware = require("./utils/middleware");
const testingRouter = require("./controllers/testing");

mongoose.connect(config.MONGODB_URI);

app.use(middleware.tokenExtractor);

app.use(express.json());

app.use("/api/blogs", blogsRouter);
app.use("/api/users", usersRouter);
app.use("/api/login", loginRouter);
app.use("/api/testing", testingRouter);

// Serve the built frontend
app.use(express.static(
  path.resolve(__dirname, "../frontend/dist")
));

// Handle frontend routes
app.get(/.*/, (req, res) => {
  res.sendFile(
    path.resolve(__dirname, "../frontend/dist/index.html")
  );
});

module.exports = app;
