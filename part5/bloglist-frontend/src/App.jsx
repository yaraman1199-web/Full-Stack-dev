import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";

import Blog from "./components/Blog";
import BlogForm from "./components/BlogForm";
import BlogView from "./components/BlogView";
import { Routes, Route, Link, useNavigate } from "react-router-dom";

import "./App.css";

import blogService from "./services/blogs";
import loginService from "./services/login";

// =========================
// Notification
// =========================

const Notification = ({ notification }) => {
  if (notification === null) {
    return null;
  }

  const className = notification.type === "error" ? "error" : "success";

  return <div className={className}>{notification.message}</div>;
};

Notification.propTypes = {
  notification: PropTypes.oneOfType([
    PropTypes.shape({
      message: PropTypes.string.isRequired,
      type: PropTypes.string,
    }),
    PropTypes.oneOf([null]),
  ]),
};

const Blogs = ({ blogs }) => {
  return (
    <div>
      <h2>blogs</h2>

      {[...blogs]
        .sort((a, b) => b.likes - a.likes)
        .map((blog) => (
          <Blog key={blog.id} blog={blog} />
        ))}
    </div>
  );
};

Blogs.propTypes = {
  blogs: PropTypes.array.isRequired,
};

// =========================
// Login
// =========================

const Login = ({
  username,
  password,
  handleLogin,
  setUsername,
  setPassword,
}) => {
  return (
    <div>
      <h2>log in to application</h2>

      <form onSubmit={handleLogin}>
        <div>
          username
          <input
            type="text"
            value={username}
            name="Username"
            onChange={({ target }) => setUsername(target.value)}
          />
        </div>

        <div>
          password
          <input
            type="password"
            value={password}
            name="Password"
            onChange={({ target }) => setPassword(target.value)}
          />
        </div>

        <button type="submit">login</button>
      </form>
    </div>
  );
};

Login.propTypes = {
  username: PropTypes.string.isRequired,
  password: PropTypes.string.isRequired,
  handleLogin: PropTypes.func.isRequired,
  setUsername: PropTypes.func.isRequired,
  setPassword: PropTypes.func.isRequired,
};

const CreateBlog = ({ createBlog }) => {
  return (
    <div>
      <h2>create new</h2>

      <BlogForm createBlog={createBlog} />
    </div>
  );
};

CreateBlog.propTypes = {
  createBlog: PropTypes.func.isRequired,
};

// =========================
// App
// =========================

const App = () => {
  const [blogs, setBlogs] = useState([]);

  const [username, setUsername] = useState("");

  const [password, setPassword] = useState("");

  const [user, setUser] = useState(null);

  const [notification, setNotification] = useState(null);

  // =========================
  // React Router
  // =========================

  // CHANGED:
  // login/logout ከጨረስን በኋላ / ለመሄድ
  const navigate = useNavigate();

  // =========================
  // Notification function
  // =========================

  const notifyWith = (message, type = "success") => {
    setNotification({
      message,
      type,
    });

    setTimeout(() => {
      setNotification(null);
    }, 5000);
  };

  // =========================
  // Get blogs
  // =========================

  useEffect(() => {
    blogService.getAll().then((initialBlogs) => {
      setBlogs(initialBlogs);
    });
  }, []);

  // =========================
  // Restore logged-in user
  // =========================

  useEffect(() => {
    const loggedUserJSON = window.localStorage.getItem("loggedBlogAppUser");

    if (loggedUserJSON) {
      const user = JSON.parse(loggedUserJSON);

      setUser(user);

      blogService.setToken(user.token);
    }
  }, []);

  // =========================
  // Login
  // =========================

  const handleLogin = async (event) => {
    event.preventDefault();

    try {
      const user = await loginService.login({
        username,
        password,
      });

      window.localStorage.setItem("loggedBlogAppUser", JSON.stringify(user));

      blogService.setToken(user.token);

      setUser(user);

      setUsername("");
      setPassword("");

      notifyWith(`Welcome back ${user.name}`);

      navigate("/");
    } catch (exception) {
      notifyWith("wrong username or password", exception);
    }
  };

  // =========================
  // Logout
  // =========================

  const handleLogout = () => {
    window.localStorage.removeItem("loggedBlogAppUser");

    blogService.setToken(null);

    setUser(null);

    notifyWith("Logged out successfully");

    // CHANGED:

    navigate("/");
  };

  // CHANGED: 5.26 - create a new blog
  const handleCreateBlog = async (blogObject) => {
    try {
      const returnedBlog = await blogService.create(blogObject);

      setBlogs(blogs.concat(returnedBlog));

      notifyWith(
        `a new blog ${returnedBlog.title} by ${returnedBlog.author} added`,
      );

      navigate("/");
    } catch (exception) {
      notifyWith("Failed to create blog", exception);
    }
  };

  // =========================
  // Like
  // =========================

  const handleLike = async (blog) => {
    if (!user) {
      return;
    }

    const blogObject = {
      likes: blog.likes + 1,
      author: blog.author,
      title: blog.title,
      url: blog.url,
    };

    if (blog.user && blog.user.id) {
      blogObject.user = blog.user.id;
    }

    const returnedBlog = await blogService.update(blog.id, blogObject);

    setBlogs(blogs.map((b) => (b.id === blog.id ? returnedBlog : b)));
  };

  // =========================
  // Delete
  // =========================

  const handleDelete = async (blog) => {
    const confirmed = window.confirm(
      `Remove blog ${blog.title} by ${blog.author}?`,
    );

    if (!confirmed) {
      return;
    }

    await blogService.remove(blog.id);

    setBlogs(blogs.filter((b) => b.id !== blog.id));
  };

  // =========================
  // Navigation + Routes
  // =========================

  return (
    <div className="app-shell">
      {/* =========================
          Navigation
          ========================= */}

      <header className="app-header">
        <h1 className="app-title">Blog App</h1>

        <nav className="main-nav" aria-label="Main navigation">
          <Link to="/">blogs</Link>
          {!user ? (
            <Link to="/login">login</Link>
          ) : (
            <>
              <Link to="/create">new blog</Link>
              <span className="user-chip">{user.name} logged in</span>
              <button onClick={handleLogout}>logout</button>
            </>
          )}
        </nav>
      </header>

      {/* Notification */}
      <Notification notification={notification} />

      {/* =========================
          Routes
          ========================= */}

      <Routes>
        {/* =========================
            /
            Blog list
            ========================= */}

        <Route path="/" element={<Blogs blogs={blogs} />} />

        {/* =========================
            /blogs/:id
            Single blog
            ========================= */}

        {/* CHANGED:
            5.25 ላይ የጨመርነው route
        */}

        <Route
          path="/blogs/:id"
          element={
            <BlogView
              blogs={blogs}
              user={user}
              handleLike={handleLike}
              handleDelete={handleDelete}
            />
          }
        />

        {/* =========================
            /login
            Login page
            ========================= */}

        <Route
          path="/create"
          element={<CreateBlog createBlog={handleCreateBlog} />}
        />

        <Route
          path="/login"
          element={
            <Login
              username={username}
              password={password}
              handleLogin={handleLogin}
              setUsername={setUsername}
              setPassword={setPassword}
            />
          }
        />
      </Routes>
    </div>
  );
};

export default App;
