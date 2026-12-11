# Mini Web Browser

A small web platform where users can browse, search, publish, and navigate between websites stored in a MongoDB database.

Built as part of a Full Stack Web Engineering Technical Assessment.

## Tech Stack

**Frontend**
- Next.js
- React
- TypeScript
- Tailwind CSS

**Backend**
- NestJS
- Node.js
- TypeScript
- REST API

**Database**
- MongoDB
- Mongoose

**Security**
- DOMPurify for HTML sanitization
- Sandboxed iframe for rendering user-generated HTML

## Features

### 1. Browse
- Enter an address in the browser address bar.
- Navigate to websites stored in the database.
- Follow internal links between websites.
- Handle invalid or non-existent addresses.

### 2. Browser Navigation
- Back and Forward navigation.
- Browser-style navigation history.
- Per-person browsing history.
- Restore previously visited pages when navigating backward or forward.
- Jump to previously visited pages from history.

### 3. Search
- Search across website content.
- Find pages using words written inside their HTML content.
- Display relevant search results.
- Navigate from search results to matching websites.

### 4. Publish
- Publish a website using a unique address.
- Provide a page title and HTML content.
- Associate published websites with an author.
- Make published websites available for browsing and searching.

### 5. User Selection
- Select a person before browsing.
- Maintain separate browsing histories for different people.
- Support multiple publishers.

## Project Structure

```text
miniweb/
│
├── frontend/
│   ├── app/
│   ├── components/
│   ├── hooks/
│   ├── services/
│   └── types/
│
├── backend/
│   └── src/
│       ├── people/
│       ├── sites/
│       ├── visits/
│       ├── search/
│       ├── app.module.ts
│       └── main.ts
│
├── seed/
│
├── .gitignore
└── README.md
```

## Prerequisites

Make sure you have the following installed:

- Node.js 22 LTS
- npm
- MongoDB Atlas account or local MongoDB
- Git

## Environment Variables

### Backend

Create a `.env` file inside the `backend` directory.

```env
PORT=4000
MONGODB_URI=your_mongodb_connection_string
```

### Frontend

Create a `.env.local` file inside the `frontend` directory.

```env
NEXT_PUBLIC_API_URL=http://localhost:4000
```

Replace the example values with your actual configuration.

## Installation

Clone the repository:

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd miniweb
```

### Backend Setup

```bash
cd backend
npm install
npm run start:dev
```

Backend will run at:

```text
http://localhost:4000
```

### Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend will run at:

```text
http://localhost:3000
```

## Database Seeding

The application includes a seed process to populate the database with sample websites and people.

The seed data is designed to provide:

- Approximately 10 interconnected websites.
- Multiple people and publishers.
- Websites with meaningful HTML content.
- Internal links between websites.
- Broken links to non-existent addresses.
- Browsing history across multiple people.
- Repeatable
