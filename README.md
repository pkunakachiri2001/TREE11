# Multi-Tree Builder
initial

<img width="1364" height="683" alt="image" src="https://github.com/user-attachments/assets/f668f273-e254-46d7-bed0-be855b2804c7" />

<img width="1335" height="692" alt="image" src="https://github.com/user-attachments/assets/a75b2805-cae6-4c0f-85b4-236acebc7901" />


A simple, interactive web application for creating and managing multiple hierarchical tree structures. Built with Python, Flask, and SQLite on the backend, and vanilla HTML, CSS, and JavaScript on the frontend.

## Features

- **Multiple Trees**: Create, manage, and switch between multiple independent trees.
- **Dynamic Node Management**: Add new nodes to any parent within the selected tree.
- **Interactive UI**:
    - Collapsible branches to easily navigate large trees.
    - Clean, visual connector lines to show parent-child relationships.
- **Persistent Storage**: All trees and nodes are saved in a SQLite database.
- **Clear Functionality**: Easily clear all nodes from a selected tree to start fresh.
- **Deployable**: Includes configuration for easy deployment to cloud services like Render.

## Local Development

To run this application on your local machine, follow these steps:

1.  **Clone the repository (or have the files locally)**.

2.  **Set up a Python virtual environment**:
    ```bash
    python -m venv .venv
    # On Windows
    .venv\\Scripts\\activate
    # On macOS/Linux
    source .venv/bin/activate
    ```

3.  **Install dependencies**:
    ```bash
    pip install -r requirements.txt
    ```

4.  **Run the application**:
    ```bash
    python app.py
    ```
    The application will start, and it will automatically create and initialize the `tree.db` database file.

5.  **View in browser**: Open your web browser and navigate to `http://127.0.0.1:5000`.
   <img width="1353" height="640" alt="image" src="https://github.com/user-attachments/assets/5a2bd995-62ac-4f6c-bc94-1179d65f086b" />


## Deployment on Render

This application is ready to be deployed on Render.

1.  **Push your code to a GitHub repository**. Make sure the `.gitignore`, `requirements.txt`, and `build.sh` files are included.

2.  **Create a new "Web Service" on Render** and connect your GitHub repository.

3.  **Use the following settings during setup**:
    - **Region**: Choose a region close to you.
    - **Branch**: `main` (or your default branch).
    - **Build Command**: `./build.sh`
    - **Start Command**: `gunicorn app:app`

Render will automatically install dependencies, run the build script to initialize the database, and start the application.

## Technologies Used

- **Backend**:
    - Python
    - Flask (for the web server and API)
    - Gunicorn (for production deployment)
- **Frontend**:
    - HTML5
    - CSS3
    - JavaScript (vanilla)
- **Database**:
    - SQLite

---
*DONE BY PKUNAKA*
