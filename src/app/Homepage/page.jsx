"use client";
import { useState, useEffect } from "react";
import CategoryDropdown from "@/component/CategoryDropdown";
import CreatePostModal from "@/component/CreatePostModal";
import PostList from "@/component/PostLists";
import MainNavbar from "@/component/MainNavbar";
import MainMenu from "@/component/MainMenu";
import { useRouter } from "next/navigation";
import { ALL_CATEGORIES, categories, filterPosts } from "@/lib/posts";

export default function Homepage() {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState(ALL_CATEGORIES);
  const [isFocused, setIsFocused] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  function highlightText(text, query) {
    if (!isFocused || !query) return text;
    const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return text
      .split(new RegExp(`(${escaped})`, "gi"))
      .map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part));
  }
  return (
    <div>
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-opacity-50">
          <CreatePostModal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            onSubmit={(postData) => {
              fetch("/api/posts", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(postData),
              })
                .then(async (res) => {
                  if (!res.ok) {
                    const errText = await res.text();
                    if (res.status === 400) {
                      throw new Error("Bad Request: " + errText);
                    } else if (res.status >= 500) {
                      throw new Error("Server Error: " + errText);
                    } else {
                      throw new Error("Unexpected Error: " + errText);
                    }
                  }
                  return res.json();
                })
                .then((data) => {
                  console.log("Post created:", data);
                  setIsModalOpen(false);
                  location.reload();
                })
                .catch((error) => {
                  console.error("Error creating post:", error.message);
                  alert(error.message);
                });
            }}
          />
        </div>
      )}
      <MainNavbar />
      <div className="min-h-screen flex flex-col md:flex-row bg-gray-100">
        {/* Sidebar */}
        <aside className="hidden md:flex flex-col w-62 max-[1049px]:w-42 bg-gray-100 text-green-500 p-6">
          <nav className="flex flex-col space-y-4">
            <MainMenu />
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-4 md:p-8">
          {/* Top Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 space-y-4 md:space-y-0">
            <div className="flex items-center space-x-2">
              <input
                type="text"
                placeholder="Search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                className="min-w-0 border border-gray-300 rounded px-4 py-2 md:w-64"
              />
              <CategoryDropdown
                selected={selectedCategory}
                onSelect={setSelectedCategory}
                options={[ALL_CATEGORIES, ...categories]}
              />
            </div>
            <button
              className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
              onClick={() => {
                const username = localStorage.getItem("username");
                if(!username) router.push("/");
                setIsModalOpen(true);
              }}
            >
              Create +
            </button>
          </div>

          {/* Posts */}
          {/*
          Fetch posts from API and render them dynamically
        */}
          {(() => {
            const [posts, setPosts] = useState([]);

            useEffect(() => {
              async function fetchPosts() {
                try {
                  const res = await fetch(`/api/posts?getAll=1`);
                  if (!res.ok) throw new Error(await res.text());
                  setPosts(await res.json());
                } catch (error) {
                  console.error("Failed to fetch posts:", error);
                }
              }
              fetchPosts();
            }, []);

            const filteredPosts = filterPosts(
              posts,
              searchQuery,
              selectedCategory
            );
            if (posts.length > 0 && filteredPosts.length === 0) {
              return <p className="text-gray-500">No post matches.</p>;
            }

            return (
              <PostList
                posts={filteredPosts}
                searchQuery={searchQuery}
                highlightText={highlightText}
              />
            );
          })()}
        </main>
        <div className="w-62 max-[1049px]:w-0"></div>
      </div>
    </div>
  );
}
