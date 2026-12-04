import React from "react";
import { render, screen, cleanup } from "@testing-library/react";
import { test, expect, vi, afterEach } from "vitest";
import "@testing-library/jest-dom/vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import BlogView from "./BlogView";

const blog = {
  id: "123",
  title: "React testing",
  author: "John Doe",
  url: "https://example.com",
  likes: 5,
  user: {
    id: "user1",
    name: "John Doe",
    username: "john",
  },
};

const otherUser = {
  id: "user2",
  name: "Other User",
  username: "other",
};

const handleLike = vi.fn();
const handleDelete = vi.fn();

afterEach(() => {
  cleanup();
  handleLike.mockClear();
  handleDelete.mockClear();
});

const renderBlogView = (user) => {
  render(
    <MemoryRouter initialEntries={["/blogs/123"]}>
      <Routes>
        <Route
          path="/blogs/:id"
          element={
            <BlogView
              blogs={[blog]}
              user={user}
              handleLike={handleLike}
              handleDelete={handleDelete}
            />
          }
        />
      </Routes>
    </MemoryRouter>,
  );
};

test("unauthenticated user sees blog information and likes but no buttons", () => {
  renderBlogView(null);

  expect(
    screen.getByRole("heading", {
      name: "React testing by John Doe",
    }),
  ).toBeInTheDocument();

  expect(screen.getByText("https://example.com")).toBeInTheDocument();
  expect(screen.getByText("likes 5")).toBeInTheDocument();

  expect(screen.queryByRole("button")).not.toBeInTheDocument();
});

test("logged-in user who is not the creator sees only the like button", () => {
  renderBlogView(otherUser);

  expect(screen.getByText("likes 5")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "like" })).toBeInTheDocument();
  expect(
    screen.queryByRole("button", { name: "remove" }),
  ).not.toBeInTheDocument();
});

test("blog creator sees both like and remove buttons", () => {
  renderBlogView(blog.user);

  expect(screen.getByRole("button", { name: "like" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "remove" })).toBeInTheDocument();
});
