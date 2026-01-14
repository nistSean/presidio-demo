# Presidio Demo

This is a simple demo project for experimenting with Presidio, a privacy-preserving data analysis tool.

## Project Structure

- `presidio-demo.js` — Main demo script
- `package.json` — Project metadata and dependencies

## Requirements

- Node.js (v14 or higher recommended)

## Setup

1. Install dependencies (if any):
   ```sh
   npm install
   ```

2. Pull the presidio images:
   ```sh
   podman pull mcr.microsoft.com/presidio-analyzer:latest
   podman pull mcr.microsoft.com/presidio-anonymizer:latest
   ```

3. Run the presidio containers:
   ```sh
   podman run -d -p 3000:3000 mcr.microsoft.com/presidio-analyzer:latest
   podman run -d -p 3001:3000 mcr.microsoft.com/presidio-anonymizer:latest

   podman ps
   ```

4. Run the demo:
   ```sh
   node presidio-demo.js
   ```

## Description

This project demonstrates basic usage of Presidio for data anonymization or PII detection. Modify `presidio-demo.js` to experiment with different data and Presidio features.

## License

This project is for demonstration purposes only.
