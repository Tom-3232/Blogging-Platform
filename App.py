from flask import Flask, request, jsonify
from flask_cors import CORS
from pymongo import MongoClient
from bson import ObjectId
import bcrypt
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt_identity
from datetime import datetime

app = Flask(__name__)
CORS(app, origins=["http://localhost:3000", "http://localhost:3001", "http://localhost:3003"])  # allow requests from React frontend running on localhost:3000, 3001, or 3003

# JWT configuration
app.config['JWT_SECRET_KEY'] = 'secret_key'  # Change in production
jwt = JWTManager(app)

# Connect to MongoDB
client = MongoClient("mongodb://localhost:27017/")
db = client["mydatabase"]
users_collection = db["users"]
posts_collection = db["posts"]
comments_collection = db["comments"]

# Register route
@app.route("/register", methods=["POST"])
def register():
    data = request.get_json()
    if not data:
        return jsonify({"error": "Invalid JSON"}), 400

    email = data.get("email")
    password = data.get("password")
    if not email or not password:
        return jsonify({"error": "Email and password are required"}), 400

    try:
        if users_collection.find_one({"email": email}):
            return jsonify({"error": "User already exists"}), 400

        hashed_password = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt())
        users_collection.insert_one({"email": email, "password": hashed_password})
        return jsonify({"message": "User registered successfully"}), 201
    except Exception as e:
        return jsonify({"error": "Database error"}), 500

# Login route
@app.route("/login", methods=["POST"])
def login():
    data = request.get_json()
    if not data:
        return jsonify({"error": "Invalid JSON"}), 400

    email = data.get("email")
    password = data.get("password")
    print(f"Login attempt for email: {email}")  # Debug log
    if not email or not password:
        return jsonify({"error": "Email and password are required"}), 400

    try:
        user = users_collection.find_one({"email": email})
        print(f"User found in DB: {user}")  # Debug log
        if not user:
            return jsonify({"error": "User not found"}), 400

        if not bcrypt.checkpw(password.encode('utf-8'), user["password"]):
            return jsonify({"error": "Invalid password"}), 400

        token = create_access_token(identity=str(user["_id"]))
        return jsonify({"token": token})
    except Exception as e:
        print(f"Exception during login: {e}")  # Debug log
        return jsonify({"error": "Database error"}), 500

# Blog posts routes
@app.route("/posts", methods=["GET"])
@jwt_required()
def get_posts():
    try:
        posts = list(posts_collection.find({}, {"_id": 0}))
        return jsonify(posts), 200
    except Exception as e:
        return jsonify({"error": "Database error"}), 500

@app.route("/posts", methods=["POST"])
@jwt_required()
def create_post():
    data = request.get_json()
    if not data:
        return jsonify({"error": "Invalid JSON"}), 400

    title = data.get("title")
    author = data.get("author")
    content = data.get("content")
    image = data.get("image")

    if not title or not author or not content:
        return jsonify({"error": "Title, author, and content are required"}), 400

    try:
        post = {
            "title": title,
            "author": author,
            "content": content,
            "image": image,
            "created_at": str(datetime.utcnow())
        }
        posts_collection.insert_one(post)
        return jsonify({"message": "Post created successfully"}), 201
    except Exception as e:
        return jsonify({"error": "Database error"}), 500

@app.route("/posts/<post_id>", methods=["PUT"])
@jwt_required()
def update_post(post_id):
    data = request.get_json()
    if not data:
        return jsonify({"error": "Invalid JSON"}), 400

    try:
        result = posts_collection.update_one({"_id": ObjectId(post_id)}, {"$set": data})
        if result.matched_count == 0:
            return jsonify({"error": "Post not found"}), 404
        return jsonify({"message": "Post updated successfully"}), 200
    except Exception as e:
        return jsonify({"error": "Database error"}), 500

@app.route("/posts/<post_id>", methods=["DELETE"])
@jwt_required()
def delete_post(post_id):
    try:
        result = posts_collection.delete_one({"_id": ObjectId(post_id)})
        if result.deleted_count == 0:
            return jsonify({"error": "Post not found"}), 404
        return jsonify({"message": "Post deleted successfully"}), 200
    except Exception as e:
        return jsonify({"error": "Database error"}), 500

# Comments routes
@app.route("/posts/<post_id>/comments", methods=["GET"])
@jwt_required()
def get_comments(post_id):
    try:
        comments = list(comments_collection.find({"post_id": post_id}, {"_id": 0}))
        return jsonify(comments), 200
    except Exception as e:
        return jsonify({"error": "Database error"}), 500

@app.route("/posts/<post_id>/comments", methods=["POST"])
@jwt_required()
def create_comment(post_id):
    data = request.get_json()
    if not data:
        return jsonify({"error": "Invalid JSON"}), 400

    author = data.get("author")
    content = data.get("content")

    if not author or not content:
        return jsonify({"error": "Author and content are required"}), 400

    try:
        comment = {
            "post_id": post_id,
            "author": author,
            "content": content,
            "created_at": str(datetime.utcnow())
        }
        comments_collection.insert_one(comment)
        return jsonify({"message": "Comment created successfully"}), 201
    except Exception as e:
        return jsonify({"error": "Database error"}), 500

if __name__ == "__main__":
    app.run(debug=True, port=3002)
