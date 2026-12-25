import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Homepage from "@/app/Homepage/page";
import OurBlogPage from "@/app/OurBlog/page";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

const post = (id, category, title, content) => ({ id, category, title, content, created_at: new Date() });
const posts = [
  post(1, "Food", "Pad thai", "noodles"),
  post(2, "Food", "Tom yam", "soup"),
  post(3, "History", "Ayutthaya", "Old noodles"),
  post(4, null, null, null),
];

const titles = () => screen.queryAllByRole("heading", { level: 2 }).map((h) => h.textContent);
const menu = () => screen.getByRole("button", { name: /▾/ });
function choose(category) {
  fireEvent.click(menu());
  fireEvent.click(screen.getByRole("option", { name: category }));
}
const search = (value) => fireEvent.change(screen.getByPlaceholderText("Search"), { target: { value } });

describe.each([
  ["Home", Homepage],
  ["Our Blog", OurBlogPage],
])("%s", (_, Page) => {
  beforeEach(async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json(posts)));
    render(<Page />);
    await screen.findByText("Pad thai");
  });
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("filters by category and search together", () => {
    expect(titles()).toEqual(["Pad thai", "Tom yam", "Ayutthaya", "Untitled"]);
    choose("Food");
    expect(titles()).toEqual(["Pad thai", "Tom yam"]);
    search("NOODLES");
    expect(titles()).toEqual(["Pad thai"]);
    choose("All categories");
    expect(titles()).toEqual(["Pad thai", "Ayutthaya"]);
    choose("Pets");
    expect(titles()).toEqual([]);
    expect(screen.getByText("No post matches.")).toBeTruthy();
  });

  it("can be used with the keyboard", () => {
    fireEvent.click(menu());
    for (const key of ["ArrowDown", "ArrowDown"]) fireEvent.keyDown(menu(), { key });
    // Not prevented, the browser would press the button again and open the menu.
    expect(fireEvent.keyDown(menu(), { key: "Enter" })).toBe(false);
    expect(menu().textContent).toContain("Food");
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(titles()).toEqual(["Pad thai", "Tom yam"]);
  });
});
