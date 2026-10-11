import React, { useState } from "react";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";

const Blog = ({ blog, user, handleLike, handleDelete }) => {
  const [showDetails, setShowDetails] = useState(false);

  const sameId =
    user &&
    blog.user &&
    blog.user.id &&
    user.id &&
    String(blog.user.id) === String(user.id);

  const sameMongoId =
    user &&
    blog.user &&
    blog.user._id &&
    user._id &&
    String(blog.user._id) === String(user._id);

  const sameUsername =
    user &&
    blog.user &&
    blog.user.username &&
    user.username &&
    blog.user.username === user.username;

  const isCreator = sameId || sameMongoId || sameUsername;

  return (
    <li>
      <div>
        <Link to={`/blogs/${blog.id}`}>
          <span>{blog.title}</span> by <span>{blog.author}</span>
        </Link>
        <button onClick={() => setShowDetails(!showDetails)}>
          {showDetails ? "hide" : "view"}
        </button>
      </div>

      {showDetails && (
        <div>
          <div>{blog.url}</div>
          <div>likes {blog.likes}</div>

          {user && handleLike && (
            <button onClick={() => handleLike(blog)}>like</button>
          )}

          {isCreator && handleDelete && (
            <button onClick={() => handleDelete(blog)}>remove</button>
          )}
        </div>
      )}
    </li>
  );
};

Blog.propTypes = {
  blog: PropTypes.shape({
    id: PropTypes.string,
    title: PropTypes.string.isRequired,
    author: PropTypes.string.isRequired,
    url: PropTypes.string,
    likes: PropTypes.number,
    user: PropTypes.shape({
      id: PropTypes.string,
      _id: PropTypes.oneOfType([PropTypes.string, PropTypes.object]),
      username: PropTypes.string,
      name: PropTypes.string,
    }),
  }).isRequired,
  user: PropTypes.shape({
    id: PropTypes.string,
    _id: PropTypes.oneOfType([PropTypes.string, PropTypes.object]),
    username: PropTypes.string,
    name: PropTypes.string,
  }),
  handleLike: PropTypes.func,
  handleDelete: PropTypes.func,
};

export default Blog;
