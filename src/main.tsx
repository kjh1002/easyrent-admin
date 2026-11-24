
  import { createRoot } from "react-dom/client";
  import { AppDialogHost } from "./app/components/AppDialog";
  import { TooltipHost } from "./app/components/FormControls";
  import App from "./app/App.tsx";
  import "./styles/index.css";

  createRoot(document.getElementById("root")!).render(
    <>
      <App />
      <AppDialogHost />
      <TooltipHost />
    </>,
  );
  