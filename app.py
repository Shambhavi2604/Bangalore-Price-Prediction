
from flask import Flask, request, jsonify
from flask_cors import CORS
from flask import render_template

import numpy as np
import pandas as pd
import pickle
import json

# Create Flask application
app = Flask(__name__)

# Enable frontend-backend communication
CORS(app)

# Load trained machine learning model
with open("model/bangalore_home_prices_model.pickle", "rb") as f:
    model = pickle.load(f)

# Load column names
with open("model/columns.json", "r") as f:
    data_columns = json.load(f)

# Extract location names
locations = data_columns["data_columns"][3:]

# Home route
@app.route("/")
def home():
    return render_template("index.html")
   
# Get available locations
@app.route("/get_location_names")
def get_location_names():
    return jsonify({
        "locations": locations
    })

# Predict house price
@app.route("/predict_home_price", methods=["POST"])
def predict_home_price():

    try:
        data = request.get_json()

        location = data["location"]
        sqft = float(data["total_sqft"])
        bhk = int(data["bhk"])
        bath = int(data["bath"])

        # Create input array
        x = np.zeros(len(data_columns["data_columns"]))

        # Assign numerical features
        x[0] = sqft
        x[1] = bath
        x[2] = bhk

        # Assign location feature
        if location in data_columns["data_columns"]:
            loc_index = data_columns["data_columns"].index(location)
            x[loc_index] = 1

        # Predict price
        predicted_price = model.predict(
            pd.DataFrame(
                [x],
                columns=data_columns["data_columns"]
            )
        )[0]

        return jsonify({
            "estimated_price": round(float(predicted_price), 2)
        })

    except (KeyError, TypeError, ValueError) as e:
        return jsonify({
            "error": str(e)
        }), 400

# Run application
if __name__ == "__main__":
    app.run(debug=True, port=5000)
