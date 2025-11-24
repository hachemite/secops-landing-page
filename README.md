🛡️ Project Frontend (SecOps Edition)

Welcome to the frontend repository. This project has been fully containerized to ensure absolute consistency across development, testing, and production environments. By moving to a Docker-based workflow, we eliminate the classic "works on my machine" class of bugs and enforce a strict boundary between our application logic and the underlying infrastructure.

🐳 Infrastructure & Docker Setup

We utilize a dual-Dockerfile strategy to strictly separate the Development Experience (DX) from Production Reality. This allows us to optimize for developer agility while simultaneously hardening our production artifacts.

1. Why two Dockerfiles?

Dockerfile.dev (The Development Environment):

Goal: Optimization for Speed of Coding and rapid iteration.

Mechanism: This container creates a mutable environment where source code is mounted rather than copied. It leverages the full Node.js runtime to support build tools, linters, and debuggers.

Key Feature (Hot Reloading): Through volume mapping, changes made to files on your host machine are instantly detected inside the container. The React development server automatically recompiles and refreshes the browser, maintaining the "instant feedback" loop developers expect.

Base Image: Uses node:18-alpine to keep the initial pull fast while ensuring compatibility with our package lockfile.

Dockerfile (The Production Build):

Goal: Optimization for Performance, Security, and Immutability.

Mechanism (Multi-Stage Build): We employ a two-step build process to ensure zero waste in the final image.

Stage 1 (Builder): Installs all dependencies (including heavy dev-dependencies) and compiles the React code into optimized, minified static HTML/CSS/JS assets.

Stage 2 (Runner): Discards the heavy Node.js runtime entirely. We copy only the compiled assets from Stage 1 into a pristine, lightweight Nginx container.

Security Benefit (Attack Surface Reduction): By removing Node.js, npm, and node_modules from the final image, we eliminate an entire class of potential supply chain vulnerabilities and runtime exploits. The final container cannot execute arbitrary JavaScript on the server side—it can only serve files.

Performance: Nginx is architected specifically for high-concurrency static file serving. It handles gzip/brotli compression and caching headers far more efficiently than a Node.js process could.

2. Nginx Configuration Strategy

The "SPA Problem": Single Page Applications (SPAs) like React handle routing on the client-side. If a user refreshes a page like /dashboard, a standard server looks for a folder named dashboard and returns a 404 error.

The Solution (nginx-internal.conf): Our custom configuration implements the "History API Fallback." It intercepts 404s and internally redirects them back to index.html. This allows React Router to take over, read the URL, and render the correct view without the user ever knowing a redirect happened.

🚀 How to Run

Method A: Traditional (Node.js required)

This method runs the application directly on your host metal. It requires you to manage Node versions manually.

# Install dependencies defined in package.json
npm install

# Start the local development server at localhost:3000
npm start


Method B: Docker (Recommended)

This method runs the application in an isolated environment, ensuring that your local tools (or lack thereof) do not affect the application's behavior.

1. Running in Development Mode:
This command establishes the link between your code editor and the container runtime.

# Build the dev image, tagging it as 'my-app-dev'
docker build -f frontend/Dockerfile.dev -t my-app-dev .

# Run the container with critical flags:
# -p 3000:3000  : Forward port 3000 so you can see the app in your browser.
# -v $(pwd)...  : "Volume Mount" - maps your live code folder into the container.
# -v /app/node...: Prevents the container's node_modules from being overwritten by your host.
docker run -p 3000:3000 -v $(pwd)/frontend:/app -v /app/node_modules my-app-dev


2. Running in Production Mode:
This simulates exactly how the app will run on a Kubernetes cluster or Cloud VPS. It is the ultimate "truth" test before deployment.

# Build the production image using the multi-stage process
docker build -f frontend/Dockerfile -t my-app-prod .

# Run the Nginx container
# Note: We map to port 80 (standard HTTP) instead of 3000.
docker run -p 80:80 my-app-prod


📂 File Structure Overview

frontend/nginx-internal.conf: The Nginx ruleset that enables SPA routing and serves as our entry point configuration.

frontend/Dockerfile.dev: The mutable development configuration file.

frontend/Dockerfile: The immutable, multi-stage production configuration file.