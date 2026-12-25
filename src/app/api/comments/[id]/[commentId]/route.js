// /api/comments/:id/:commentId, where id is the post
async function forward(params, options) {
  const { id, commentId } = await params;
  const path = `/posts/${encodeURIComponent(id)}/comments/${encodeURIComponent(commentId)}`;
  try {
    const res = await fetch(process.env.NEST_API_URL + path, options);
    if (res.status === 204) return new Response(null, { status: 204 });
    return Response.json(await res.json(), { status: res.status });
  } catch (error) {
    console.error(`Error in ${options.method} ${path}:`, error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(request, { params }) {
  const { text } = await request.json().catch(() => ({}));
  if (!text) {
    return Response.json({ error: "Text is required" }, { status: 400 });
  }
  return forward(params, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });
}

export async function DELETE(request, { params }) {
  return forward(params, { method: "DELETE" });
}
