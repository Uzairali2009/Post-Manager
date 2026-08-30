require("dotenv").config();

const express = require("express");
const cors = require("cors");
const supabase = require("./supabase");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "CRUD Post API is running 🚀" });
});

app.get("/api/posts", async (req, res) => {
  const { data, error } = await supabase
    .from("posts")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return res.status(500).json({ message: error.message });
  res.json(data);
});

app.get("/api/posts/:id", async (req, res) => {
  const { data, error } = await supabase
    .from("posts")
    .select("*")
    .eq("id", req.params.id)
    .single();

  if (error) return res.status(404).json({ message: "Post not found" });
  res.json(data);
});

app.post("/api/posts", async (req, res) => {
  const { title, content } = req.body;

  if (!title?.trim() || !content?.trim()) {
    return res.status(400).json({ message: "Title and content are required" });
  }

  const { data, error } = await supabase
    .from("posts")
    .insert([{ title: title.trim(), content: content.trim() }])
    .select();

  if (error) return res.status(500).json({ message: error.message });
  res.status(201).json(data[0]);
});

app.put("/api/posts/:id", async (req, res) => {
  const { title, content } = req.body;

  if (!title?.trim() || !content?.trim()) {
    return res.status(400).json({ message: "Title and content are required" });
  }

  const { data, error } = await supabase
    .from("posts")
    .update({ title: title.trim(), content: content.trim() })
    .eq("id", req.params.id)
    .select();

  if (error) return res.status(500).json({ message: error.message });
  if (!data.length) return res.status(404).json({ message: "Post not found" });

  res.json(data[0]);
});

app.delete("/api/posts/:id", async (req, res) => {
  const { data, error } = await supabase
    .from("posts")
    .delete()
    .eq("id", req.params.id)
    .select();

  if (error) return res.status(500).json({ message: error.message });
  if (!data.length) return res.status(404).json({ message: "Post not found" });

  res.json({ message: "Post deleted successfully" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});
