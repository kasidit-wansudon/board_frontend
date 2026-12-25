export const categories = [
  "History",
  "Food",
  "Pets",
  "Health",
  "Fashion",
  "Exercise",
  "Others",
];

export const ALL_CATEGORIES = "All categories";

/** Posts of the category whose title or content contains the search text. */
export function filterPosts(posts, search, category) {
  const text = search.trim().toLowerCase();
  return posts.filter(
    (post) =>
      (category === ALL_CATEGORIES || post.category === category) &&
      [post.title, post.content].some((s) =>
        (s || "").toLowerCase().includes(text)
      )
  );
}
