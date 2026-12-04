import React from "react";
import { render, screen } from "@testing-library/react";
import { test, expect, vi, afterEach } from "vitest";
import { MemoryRouter } from "react-router-dom";
import BlogForm from "./BlogForm";
import { cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom/vitest";
import Blog from "./Blog";

afterEach(() => {
  cleanup();
});

test("unauthenticated user sees blog information and likes but no action buttons", async () => {
  const blog = {
    title: "React testing",
    author: "John Doe",
    url: "https://example.com",
    likes: 5,
    user: {
      name: "John Doe",
      username: "john",
      id: "123",
    },
  };

  render(
    <MemoryRouter>
      <Blog
        blog={blog}
        user={null}
        handleLike={vi.fn()}
        handleDelete={vi.fn()}
      />
    </MemoryRouter>,
  );

  await userEvent.click(screen.getByText("view"));

  expect(screen.getByText("React testing")).toBeInTheDocument();
  expect(screen.getByText("John Doe")).toBeInTheDocument();
  expect(screen.getByText("https://example.com")).toBeInTheDocument();
  expect(screen.getByText("likes 5")).toBeInTheDocument();

  expect(
    screen.queryByRole("button", { name: /like/i }),
  ).not.toBeInTheDocument();

  expect(
    screen.queryByRole("button", { name: /remove|delete/i }),
  ).not.toBeInTheDocument();
});

test("logged-in user who did not create the blog sees only the like button", async () => {
  const blog = {
    title: "React testing",
    author: "John Doe",
    url: "https://example.com",
    likes: 5,
    user: {
      name: "John Doe",
      username: "john",
      id: "123",
    },
  };

  const otherUser = {
    username: "otheruser",
    name: "Other User",
    token: "test-token",
  };

  render(
    <MemoryRouter>
      <Blog
        blog={blog}
        user={otherUser}
        handleLike={vi.fn()}
        handleDelete={vi.fn()}
      />
    </MemoryRouter>,
  );

  await userEvent.click(screen.getByText("view"));

  expect(screen.getByRole("button", { name: /like/i })).toBeInTheDocument();

  expect(
    screen.queryByRole("button", { name: /remove|delete/i }),
  ).not.toBeInTheDocument();
});

test("blog creator sees both like and delete buttons", async () => {
  const blog = {
    title: "React testing",
    author: "John Doe",
    url: "https://example.com",
    likes: 5,
    user: {
      name: "John Doe",
      username: "john",
      id: "123",
    },
  };

  const creator = {
    username: "john",
    name: "John Doe",
    token: "test-token",
  };

  render(
    <MemoryRouter>
      <Blog
        blog={blog}
        user={creator}
        handleLike={vi.fn()}
        handleDelete={vi.fn()}
      />
    </MemoryRouter>,
  );

  await userEvent.click(screen.getByText("view"));

  expect(screen.getByRole("button", { name: /like/i })).toBeInTheDocument();

  expect(
    screen.getByRole("button", { name: /remove|delete/i }),
  ).toBeInTheDocument();
});
