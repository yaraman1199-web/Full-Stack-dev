const path = require("path");
const config = require("./utils/config");
const express = require("express");
const app = express();
const mongoose = require("mongoose");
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

const frontendDist = path.resolve(__dirname, "../frontend/dist");

app.use(express.static(frontendDist));

app.get("/{*splat}", (request, response, next) => {
  if (request.path.startsWith("/api/")) {
    return next();
  }

  response.sendFile(path.join(frontendDist, "index.html"), (error) => {
    if (error) next(error);
  });
});

module.exports = app;
