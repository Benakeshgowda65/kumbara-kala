from flask import Flask, request, jsonify, render_template
from flask_cors import CORS
from openai import OpenAI
from dotenv import load_dotenv
import os
import json

# Load environment variables
load_dotenv()

app = Flask(__name__)
CORS(app)

# OpenAI client
client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

# ─────────────────────────────────────────
# Load catalog data
# ─────────────────────────────────────────
def load_catalog():
    with open("data/catalog.json", "r") as f:
        return json.load(f)

# ─────────────────────────────────────────
# ROUTES
# ─────────────────────────────────────────

# Home - Catalog Page
@app.route("/")
def index():
    return render_template("index.html")

# Story Generator Page
@app.route("/generator")
def generator():
    return render_template("generator.html")

# Artisan Bio Page
@app.route("/artisan")
def artisan():
    return render_template("artisan.html")

# ─────────────────────────────────────────
# PWA Assets (Service Worker & Manifest)
# ─────────────────────────────────────────
from flask import send_from_directory

@app.route('/sw.js')
def serve_sw():
    return send_from_directory('static', 'sw.js', mimetype='application/javascript')

@app.route('/manifest.json')
def serve_manifest():
    return send_from_directory('static', 'manifest.json', mimetype='application/json')

# ─────────────────────────────────────────
# API - Get All Catalog Items
# ─────────────────────────────────────────
@app.route("/api/catalog", methods=["GET"])
def get_catalog():
    try:
        catalog = load_catalog()
        return jsonify(catalog)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# ─────────────────────────────────────────
# API - Generate Benefit Card Story (OpenAI)
# ─────────────────────────────────────────
@app.route("/api/generate-story", methods=["POST"])
def generate_story():
    try:
        data = request.json
        item_name = data.get("item_name", "Clay Pot")
        item_type = data.get("item_type", "utensil")
        artisan_name = data.get("artisan_name", "Local Artisan")
        village = data.get("village", "Karnataka")

        prompt = f"""
        You are a cultural storyteller for Indian clay pottery.
        
        Generate a short, powerful "Benefit Card" for a clay item with these details:
        - Item: {item_name}
        - Type: {item_type}
        - Made by: {artisan_name} from {village}
        
        The card must include:
        1. ONE headline (max 8 words, bold claim about health/eco benefit)
        2. TWO health or eco benefits (1 sentence each, scientific but simple)
        3. ONE cultural pride sentence about the potter's heritage
        4. ONE call to action (max 6 words)
        
        Format as JSON:
        {{
            "headline": "...",
            "benefit1": "...",
            "benefit2": "...",
            "heritage": "...",
            "cta": "..."
        }}
        
        Keep language simple, warm, and inspiring. 
        Do NOT use markdown. Return only valid JSON.
        """

        response = client.chat.completions.create(
            model="gpt-4o",
            messages=[
                {"role": "system", "content": "You are a cultural branding expert for Indian handicrafts."},
                {"role": "user", "content": prompt}
            ],
            max_tokens=400,
            temperature=0.8
        )

        story_text = response.choices[0].message.content.strip()
        story_json = json.loads(story_text)

        return jsonify({
            "success": True,
            "story": story_json,
            "item_name": item_name,
            "artisan_name": artisan_name,
            "village": village
        })

    except json.JSONDecodeError:
        return jsonify({"error": "AI response format error"}), 500
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# ─────────────────────────────────────────
# API - Save Artisan Profile
# ─────────────────────────────────────────
@app.route("/api/save-artisan", methods=["POST"])
def save_artisan():
    try:
        data = request.json
        with open("data/artisan.json", "w") as f:
            json.dump(data, f, indent=2)
        return jsonify({"success": True, "message": "Artisan profile saved!"})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# ─────────────────────────────────────────
# API - Get Artisan Profile
# ─────────────────────────────────────────
@app.route("/api/get-artisan", methods=["GET"])
def get_artisan():
    try:
        with open("data/artisan.json", "r") as f:
            artisan = json.load(f)
        return jsonify(artisan)
    except FileNotFoundError:
        return jsonify({
            "name": "",
            "phone": "",
            "village": "",
            "experience": "",
            "specialty": ""
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# ─────────────────────────────────────────
# Run App
# ─────────────────────────────────────────
# ─────────────────────────────────────────
# ERROR HANDLERS
# ─────────────────────────────────────────
@app.errorhandler(404)
def not_found(e):
    return jsonify({"error": "Route not found"}), 404

@app.errorhandler(500)
def server_error(e):
    return jsonify({"error": "Internal server error"}), 500
if __name__ == "__main__":
    app.run(debug=True, port=5000) 
