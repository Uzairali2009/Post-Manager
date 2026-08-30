import { useEffect, useState } from "react";
import "./App.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function App() {
  const [posts, setPosts] = useState([]);
  const [form, setForm] = useState({ title: "", content: "" });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);

  const getPosts = async () => {
    try {
      const res = await fetch(`${API_URL}/api/posts`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed");
      setPosts(data);
    } catch (err) {
      console.error(err);
      alert("Posts load nahi ho rahe. Backend check karo.");
    }
  };

  useEffect(() => {
    getPosts();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim()) {
      alert("Title aur content likho.");
      return;
    }

    setLoading(true);
    try {
      const url = editingId
        ? `${API_URL}/api/posts/${editingId}`
        : `${API_URL}/api/posts`;

      const res = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Something went wrong");

      setForm({ title: "", content: "" });
      setEditingId(null);
      await getPosts();
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  const editPost = (post) => {
    setEditingId(post.id);
    setForm({ title: post.title, content: post.content });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deletePost = async (id) => {
    if (!window.confirm("Ye post delete karni hai?")) return;

    try {
      const res = await fetch(`${API_URL}/api/posts/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Delete failed");
      await getPosts();
    } catch (err) {
      alert(err.message);
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm({ title: "", content: "" });
  };

  return (
    <div className="app">
      <header className="header">
        <div className="header-inner">
          <h1>Post Manager </h1>
          <p>React + Express + Supabase CRUD</p>
        </div>
      </header>

      <main className="container">
        <section className="form-card">
          <h2>{editingId ? "Edit Post" : " Create Post"}</h2>
          <form onSubmit={handleSubmit}>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Post title"
            />
            <textarea
              name="content"
              value={form.content}
              onChange={handleChange}
              placeholder="Write your post..."
              rows="5"
            />
            <div className="buttons">
              <button className="primary" disabled={loading}>
                {loading ? "Saving..." : editingId ? "Update Post" : "Add Post"}
              </button>
              {editingId && (
                <button type="button" className="cancel" onClick={cancelEdit}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        <div className="section-title">
          <h2>All Posts</h2>
          <span>{posts.length} Posts</span>
        </div>

        {posts.length === 0 ? (
          <div className="empty">
            <h3>No posts yet </h3>
            <p>Apni first post create karo.</p>
          </div>
        ) : (
          <section className="grid">
            {posts.map((post) => (
              <article className="post" key={post.id}>
                <div className="meta">
                  <span>#{post.id}</span>
                  <small>{new Date(post.created_at).toLocaleDateString()}</small>
                </div>
                <h3>{post.title}</h3>
                <p>{post.content}</p>
                <div className="actions">
                  <button className="edit" onClick={() => editPost(post)}>
                     Edit
                  </button>
                  <button className="delete" onClick={() => deletePost(post.id)}>
                     Delete
                  </button>
                </div>
              </article>
            ))}
          </section>
        )}
      </main>
    </div>
  );
}
