import React from "react";
import { createRoot } from "react-dom/client";

import "./styles/tokens/fonts.css";
import "./styles/tokens/colors.css";
import "./styles/tokens/typography.css";
import "./styles/tokens/spacing.css";
import "./styles/tokens/effects.css";
import "./styles/ds-components.css";
import "./styles/app.css";
import "./styles/local.css";

import { DataProvider } from "./DataContext.jsx";
import { App } from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <DataProvider>
    <App />
  </DataProvider>
);
