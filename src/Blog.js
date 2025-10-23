import React, { useState, useEffect } from "react";

function Blog() {
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [image, setImage] = useState(null);
  const [content, setContent] = useState("");
  const [posts, setPosts] = useState([]);
  const [editingPost, setEditingPost] = useState(null);
  const [comments, setComments] = useState({});
  const [newComment, setNewComment] = useState("");
  const [commentAuthor, setCommentAuthor] = useState("");

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      alert("Please login first");
      return;
    }
    try {
      const response = await fetch("http://127.0.0.1:3002/posts", {
        headers: { "Authorization": `Bearer ${token}` },
      });
      const data = await response.json();
      setPosts(data);
    } catch (err) {
      console.error("Error fetching posts:", err);
    }
  };

  const handlePublish = async () => {
    if (!title || !author || !content) return alert("Please fill all fields!");

    const token = localStorage.getItem("token");
    if (!token) {
      alert("Please login first");
      return;
    }

    try {
      const response = await fetch("http://127.0.0.1:3002/posts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({ title, author, content, image }),
      });

      if (response.ok) {
        alert("Post published!");
        fetchPosts();
        setTitle("");
        setAuthor("");
        setContent("");
        setImage(null);
      } else {
        alert("Failed to publish post");
      }
    } catch (err) {
      console.error("Error publishing post:", err);
    }
  };

  const handleEdit = (post) => {
    setEditingPost(post);
    setTitle(post.title);
    setAuthor(post.author);
    setContent(post.content);
    setImage(post.image);
  };

  const handleUpdate = async () => {
    if (!editingPost) return;

    const token = localStorage.getItem("token");
    if (!token) {
      alert("Please login first");
      return;
    }

    try {
      const response = await fetch(`http://127.0.0.1:3002/posts/${editingPost._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({ title, author, content, image }),
      });

      if (response.ok) {
        alert("Post updated!");
        fetchPosts();
        setEditingPost(null);
        setTitle("");
        setAuthor("");
        setContent("");
        setImage(null);
      } else {
        alert("Failed to update post");
      }
    } catch (err) {
      console.error("Error updating post:", err);
    }
  };

  const handleDelete = async (postId) => {
    if (!confirm("Are you sure you want to delete this post?")) return;

    const token = localStorage.getItem("token");
    if (!token) {
      alert("Please login first");
      return;
    }

    try {
      const response = await fetch(`http://127.0.0.1:3002/posts/${postId}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` },
      });

      if (response.ok) {
        alert("Post deleted!");
        fetchPosts();
      } else {
        alert("Failed to delete post");
      }
    } catch (err) {
      console.error("Error deleting post:", err);
    }
  };

  const fetchComments = async (postId) => {
    const token = localStorage.getItem("token");
    if (!token) {
      alert("Please login first");
      return;
    }
    try {
      const response = await fetch(`http://127.0.0.1:3002/posts/${postId}/comments`, {
        headers: { "Authorization": `Bearer ${token}` },
      });
      const data = await response.json();
      setComments((prev) => ({ ...prev, [postId]: data }));
    } catch (err) {
      console.error("Error fetching comments:", err);
    }
  };

  const handleAddComment = async (postId) => {
    if (!commentAuthor || !newComment) return alert("Please fill comment fields!");

    const token = localStorage.getItem("token");
    if (!token) {
      alert("Please login first");
      return;
    }

    try {
      const response = await fetch(`http://127.0.0.1:3002/posts/${postId}/comments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({ author: commentAuthor, content: newComment }),
      });

      if (response.ok) {
        alert("Comment added!");
        fetchComments(postId);
        setNewComment("");
        setCommentAuthor("");
      } else {
        alert("Failed to add comment");
      }
    } catch (err) {
      console.error("Error adding comment:", err);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="blog-container" style={{ textAlign: "center", marginTop: "20px" }}>
      <h1>MiniBlog</h1>

      {/* Blog form */}
      <form>
        <input
          type="text"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        /><br /><br />

        <input
          type="text"
          placeholder="Author"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
        /><br /><br />

        <input type="file" accept="image/*" onChange={handleImageChange} /><br /><br />

        <textarea
          placeholder="Content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
        /><br /><br />

        {editingPost ? (
          <button type="button" onClick={handleUpdate}>Update</button>
        ) : (
          <button type="button" onClick={handlePublish}>Publish</button>
        )}
      </form>

      <hr />

      {/* Display Blog Posts */}
      <div className="posts">
        {posts.map((post) => (
          <div key={post._id} style={{ marginBottom: "30px", textAlign: "left", border: "1px solid #ddd", padding: "15px", borderRadius: "10px" }}>
            <h2>{post.title}</h2>
            <p><b>By:</b> {post.author}</p>
            {post.image && <img src={post.image} alt="blog" style={{ maxWidth: "100%", height: "auto" }} />}
            <p>{post.content}</p>
            <button onClick={() => handleEdit(post)}>Edit</button>
            <button onClick={() => handleDelete(post._id)}>Delete</button>

            {/* Comments Section */}
            <div style={{ marginTop: "20px" }}>
              <h4>Comments</h4>
              <button onClick={() => fetchComments(post._id)}>Load Comments</button>
              {comments[post._id] && comments[post._id].map((comment, idx) => (
                <div key={idx} style={{ border: "1px solid #ccc", padding: "10px", margin: "5px 0" }}>
                  <p><b>{comment.author}:</b> {comment.content}</p>
                  <small>{comment.created_at}</small>
                </div>
              ))}
              <input
                type="text"
                placeholder="Your name"
                value={commentAuthor}
                onChange={(e) => setCommentAuthor(e.target.value)}
              /><br /><br />
              <textarea
                placeholder="Add a comment"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
              /><br /><br />
              <button onClick={() => handleAddComment(post._id)}>Add Comment</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Blog;
