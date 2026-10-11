const { test, expect, beforeEach, describe } = require("@playwright/test");

describe("Blog app", () => {
  beforeEach(async ({ page, request }) => {
    await request.post("http://localhost:3003/api/testing/reset");

    await request.post("http://localhost:3003/api/users", {
      data: {
        username: "testuser",
        password: "password",
        name: "Test User",
      },
    });

    await page.goto("http://localhost:5173/login");
  });

  const login = async (page, username = "testuser", password = "password") => {
    await page.locator('input[name="Username"]').fill(username);
    await page.locator('input[name="Password"]').fill(password);
    await page.getByRole("button", { name: "login" }).click();
  };

  test("Login succeeds with the correct username/password combination", async ({
    page,
  }) => {
    await login(page, "testuser", "password");

    await expect(page.getByText("Welcome back Test User")).toBeVisible();
    await expect(page.getByText("Test User logged in")).toBeVisible();
  });

  test("Login fails if the username/password is incorrect", async ({
    page,
  }) => {
    await login(page, "testuser", "wrongpassword");

    await expect(page.getByText("wrong username or password")).toBeVisible();
  });

  test("A logged-in user can create a blog", async ({ page }) => {
    await login(page);

    await page.getByRole("link", { name: "new blog" }).click();
    await page.locator('input[name="Title"]').fill("My first E2E blog");
    await page.locator('input[name="Author"]').fill("Test User");
    await page.locator('input[name="Url"]').fill("https://example.com");
    await page.getByRole("button", { name: "create" }).click();

    await expect(
      page.getByRole("link", { name: "My first E2E blog by Test User" }),
    ).toBeVisible();
  });

  test("A logged-in user can like blogs", async ({ page }) => {
    await login(page);

    await page.getByRole("link", { name: "new blog" }).click();
    await page.locator('input[name="Title"]').fill("Blog to like");
    await page.locator('input[name="Author"]').fill("Test User");
    await page.locator('input[name="Url"]').fill("https://example.com");
    await page.getByRole("button", { name: "create" }).click();

    await page.getByRole("link", { name: "Blog to like by Test User" }).click();
    await expect(page.getByText("likes 0")).toBeVisible();

    await page.getByRole("button", { name: "like" }).click();

    await expect(page.getByText("likes 1")).toBeVisible();
  });

  test("A logged-in user can delete a blog", async ({ page }) => {
    await login(page);

    await page.getByRole("link", { name: "new blog" }).click();
    await page.locator('input[name="Title"]').fill("Blog to delete");
    await page.locator('input[name="Author"]').fill("Test User");
    await page.locator('input[name="Url"]').fill("https://example.com");
    await page.getByRole("button", { name: "create" }).click();

    await page
      .getByRole("link", { name: "Blog to delete by Test User" })
      .click();
    await expect(page.getByRole("button", { name: "remove" })).toBeVisible();

    page.once("dialog", (dialog) => dialog.accept());
    await page.getByRole("button", { name: "remove" }).click();

    await expect(
      page.getByRole("link", { name: "Blog to delete by Test User" }),
    ).not.toBeVisible();
  });
});
