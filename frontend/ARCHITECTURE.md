# Frontend structure (MVC)

The frontend is a standalone React application. The Java project remains an API and is reached through the `/api` client.

```text
src/
  models/       API client and data access/persistence
  controllers/  React state, actions, and application workflows
  views/
    pages/      route screens
    components/ reusable visual components
  routes/       React Router configuration
  styles/       frontend-only styles
```

Responsibilities:

- **Models** (`bookModel`, `categoryModel`, `authModel`, `preferencesModel`) read and persist application data and call the backend API.
- **Controllers** (`AuthController`, `useCatalogController`, `useCategoriesController`, `readingProgressController`) coordinate state and actions for views.
- **Views** render pages and reusable components. They use controllers/models instead of defining backend access details.
- **Routes** map URLs to views and shared layouts.

Run the frontend from this directory with `npm run dev`. Configure `VITE_API_URL` if the backend API is not available at the Vite `/api` proxy.
