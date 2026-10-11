import React from "react";
import PropTypes from "prop-types";
import { useParams } from "react-router-dom";

const BlogView = ({ blogs, user, handleLike, handleDelete }) => {
  const { id } = useParams();
  const blog = blogs.find((blog) => blog.id === id);

  if (!blog) {
    return null;
  }

  const isCreator =
    user &&
    blog.user &&
    [blog.user.id, blog.user._id, blog.user?._id?.toString?.()].includes(
      user.id,
    );

  return (
    <div>
      <h2>
        {blog.title} by {blog.author}
      </h2>

      <div>
        <a href={blog.url}>{blog.url}</a>
      </div>

      <div>
        likes {blog.likes}
        {user && <button onClick={() => handleLike(blog)}>like</button>}
      </div>

      <div>Added by {blog.user?.name ?? "Unknown user"}</div>

      {isCreator && <button onClick={() => handleDelete(blog)}>remove</button>}
    </div>
  );
};

BlogView.propTypes = {
  blogs: PropTypes.array.isRequired,
  user: PropTypes.shape({
    id: PropTypes.string,
    username: PropTypes.string,
    name: PropTypes.string,
  }),
  handleLike: PropTypes.func.isRequired,
  handleDelete: PropTypes.func.isRequired,
};

export default BlogView;
