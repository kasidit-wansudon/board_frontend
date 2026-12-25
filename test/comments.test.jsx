import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import PostDetailPage from "@/app/Homepage/[id]/page";
import { DELETE, PATCH } from "@/app/api/comments/[id]/[commentId]/route";

vi.mock("next/navigation", () => ({
  useParams: () => ({ id: "7" }),
  useRouter: () => ({ back: vi.fn(), push: vi.fn() }),
}));

const user = (username) => ({ username, avatar_url: "/a.png" });
const comment = (id, username, text) => ({
  id,
  text,
  created_by: username,
  created_at: new Date().toISOString(),
  user_info: user(username),
});

let comments; // what the server has
let refuse;
let requests;

/** Stands in for the backend; the page reaches it through the real routes of the app. */
async function server(url, options = {}) {
  const method = options.method || "GET";
  if (url === "/api/posts/7") {
    return Response.json({ id: 7, title: "T", content: "C", created_at: new Date(), user_info: user("oak") });
  }
  if (url === "/api/comments/7") return Response.json(comments);

  const page = url.match(/^\/api\/comments\/(\d+)\/(\d+)$/);
  if (page) {
    const params = Promise.resolve({ id: page[1], commentId: page[2] });
    const request = new Request(`http://localhost${url}`, options);
    return { PATCH, DELETE }[method](request, { params });
  }

  requests.push([method, url, options.body && JSON.parse(options.body)]);
  if (refuse) return Response.json({ message: "refused" }, { status: 404 });
  const id = Number(url.split("/").at(-1));
  if (method === "DELETE") {
    comments = comments.filter((c) => c.id !== id);
    return new Response(null, { status: 204 });
  }
  comments = comments.map((c) => (c.id === id ? { ...c, ...JSON.parse(options.body) } : c));
  return Response.json(comments.find((c) => c.id === id));
}

beforeEach(async () => {
  process.env.NEST_API_URL = "http://backend";
  comments = [comment(1, "oak", "mine"), comment(2, "somebody", "not mine")];
  refuse = false;
  requests = [];
  localStorage.setItem("username", "oak");
  vi.stubGlobal("fetch", vi.fn(server));
  render(<PostDetailPage />);
  await screen.findByText("mine");
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const press = (name, inside = screen) => fireEvent.click(inside.getByRole("button", { name }));

it("shows the buttons only on one's own comments", () => {
  // getByRole fails when there are two of them
  const own = screen.getByRole("button", { name: "Edit" }).parentElement.parentElement;
  expect(own.textContent).toContain("mine");
  expect(own.textContent).not.toContain("not mine");
  expect(screen.getAllByRole("button", { name: "Delete" })).toHaveLength(1);
});

it("changes a comment", async () => {
  press("Edit");
  const box = screen.getByRole("textbox", { name: "Comment" });
  expect(box.value).toBe("mine");
  fireEvent.change(box, { target: { value: "  " } });
  expect(screen.getByRole("button", { name: "Save" }).disabled).toBe(true);
  fireEvent.change(box, { target: { value: "changed " } });
  press("Save");
  await screen.findByText("changed");
  expect(requests).toEqual([["PATCH", "http://backend/posts/7/comments/1", { text: "changed" }]]);
  expect(screen.queryByRole("textbox")).toBeNull();
});

it("deletes a comment only after a confirmation", async () => {
  press("Delete");
  press("Cancel", within(screen.getByRole("dialog")));
  expect(requests).toEqual([]);
  press("Delete");
  press("Delete", within(screen.getByRole("dialog")));
  await waitFor(() => expect(screen.queryByText("mine")).toBeNull());
  expect(requests).toEqual([["DELETE", "http://backend/posts/7/comments/1", undefined]]);
  expect(screen.getByText(/1 Comments/)).toBeTruthy();
});

it("keeps the text and says so when saving did not work", async () => {
  refuse = true;
  press("Edit");
  fireEvent.change(screen.getByRole("textbox", { name: "Comment" }), { target: { value: "changed" } });
  press("Save");
  await screen.findByText("The comment could not be saved.");
  expect(screen.getByRole("textbox", { name: "Comment" }).value).toBe("changed");
});
