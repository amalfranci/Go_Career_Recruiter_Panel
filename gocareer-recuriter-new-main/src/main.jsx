import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import QueryProvider from "./app/providers/QueryProvider.jsx";
import "./styles.css";
import "./services/interceptors.js";
import "@/features/messages/styles/messages.css";
import "@/features/support/styles/support.css";
import "@/features/jobs/styles/jobs-dashboard.css";
import "@/features/jobs/styles/kanbans-dashboard.css";
import "@/features/offers/styles/offers.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <QueryProvider>
        <App />
      </QueryProvider>
    </BrowserRouter>
  </StrictMode>,
);
