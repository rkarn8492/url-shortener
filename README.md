# URL Shortener

A full-stack URL shortening service built with Node.js backend and React frontend.

## Features

- Shorten long URLs into compact codes
- Redirect to original URLs using short codes
- View click analytics for shortened URLs
- Rate limiting to prevent abuse
- RESTful API for URL management

## API Endpoints

- `GET /` - API status
- `POST /api/shorten` - Create a short URL (body: `{ url: "https://example.com" }`)
- `GET /:code` - Redirect to original URL
- `GET /api/analytics/:code` - Get click analytics
- `GET /api/urls` - List all shortened URLs

## How to Start the Backend

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the server:
   ```bash
   npm start. or node server.js
   ```

The backend will run on http://localhost:5001

## How to Start the Frontend

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```

The frontend will run on http://localhost:3000

## How to Run the Test Cases

### Backend Tests

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Run the tests:
   ```bash
   npm test
   ```

The tests use Jest and Supertest to verify API functionality.


## Project Structure

```
url-shortener/
├── backend/
│   ├── server.js
│   ├── server.test.js
│   └── package.json
└── frontend/
    ├── src/
    ├── public/
    └── package.json
```

## Technologies Used

- Backend: Node.js, Express, Jest, Supertest
- Frontend: React, Create React App

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)
