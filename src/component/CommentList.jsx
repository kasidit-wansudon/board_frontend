import { useState } from "react";
import { FaClock } from "react-icons/fa";

const formatTimeAgo = (isoDate) => {
  const delta = Math.floor((Date.now() - new Date(isoDate)) / 1000);
  if (delta < 3600) return `${Math.floor(delta / 60)}m ago`;
  if (delta < 86400) return `${Math.floor(delta / 3600)}h ago`;
  if (delta < 2592000) return `${Math.floor(delta / 86400)}d ago`;
  return `${Math.floor(delta / 2592000)}mo. ago`;
};

/**
 * CommentList Component
 * Props:
 * - comments: Array of { id, user_info: { username, avatar_url }, text, created_at, created_by }
 * - currentUser: string (username), sees "Edit" and "Delete" on the own comments
 * - onEdit: async fn(comment, text), throws when it did not work
 * - onDelete: async fn(comment), throws when it did not work
 */
export default function CommentList({
  comments,
  currentUser,
  onEdit,
  onDelete,
}) {
  return (
    <div className="space-y-4">
      {comments.map((c) => (
        <Comment
          key={c.id}
          comment={c}
          isOwner={Boolean(currentUser) && currentUser === c.created_by}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}

function Comment({ comment: c, isOwner, onEdit, onDelete }) {
  const [mode, setMode] = useState("read"); // "read", "edit" or "delete"
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const avatar =
    c.user_info?.avatar_url || `https://i.pravatar.cc/40?u=${c.id}`;
  const name = c.user_info?.username || c.created_by || "Unknown";

  function start(nextMode) {
    setText(c.text);
    setError("");
    setMode(nextMode);
  }

  async function run(action) {
    setBusy(true);
    setError("");
    try {
      await action();
      setMode("read");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="bg-white p-1  rounded  flex space-x-4">
      <img
        src={avatar}
        alt={name}
        className="w-10 h-10 rounded-full object-cover"
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-start space-x-4">
          <span className="font-medium">{name}</span>
          <span className="flex items-center text-xs text-gray-400">
            <FaClock className="mr-1" />
            {formatTimeAgo(c.created_at)}
          </span>
        </div>
        {mode === "edit" ? (
          <div className="mt-2">
            <textarea
              className="w-full border border-gray-300 rounded p-2 mb-2 resize-none"
              rows={3}
              aria-label="Comment"
              value={text}
              onChange={(e) => setText(e.target.value)}
              autoFocus
            />
            {error && <p className="text-sm text-red-600 mb-2">{error}</p>}
            <div className="flex justify-end space-x-4">
              <button
                onClick={() => setMode("read")}
                className="px-4 py-2 border border-green-500 text-success rounded"
              >
                Cancel
              </button>
              <button
                onClick={() => run(() => onEdit(c, text.trim()))}
                disabled={busy || !text.trim()}
                className="px-4 py-2 bg-success text-white rounded disabled:opacity-50"
              >
                Save
              </button>
            </div>
          </div>
        ) : (
          <p className="text-sm text-gray-700 break-words">{c.text}</p>
        )}
        {isOwner && mode !== "edit" && (
          <div className="flex items-center space-x-4 text-sm">
            <button
              onClick={() => start("edit")}
              className="py-1 text-gray-500 hover:text-black"
            >
              Edit
            </button>
            <button
              onClick={() => start("delete")}
              className="py-1 text-gray-500 hover:text-red-600"
            >
              Delete
            </button>
          </div>
        )}
      </div>
      {mode === "delete" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div
            role="dialog"
            aria-label="Delete the comment"
            className="bg-white p-6 rounded shadow max-w-sm w-full"
          >
            <h3 className="text-center font-semibold mb-2">
              Please confirm if you wish to delete the comment
            </h3>
            <p className="text-sm text-center text-gray-600 mb-4">
              Once deleted, it cannot be recovered.
            </p>
            {error && (
              <p className="text-sm text-center text-red-600 mb-4">{error}</p>
            )}
            <div className="flex justify-center space-x-4">
              <button
                className="px-4 py-2 rounded border text-gray-600"
                onClick={() => setMode("read")}
              >
                Cancel
              </button>
              <button
                className="px-4 py-2 rounded bg-red-500 text-white disabled:opacity-50"
                disabled={busy}
                onClick={() => run(() => onDelete(c))}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
