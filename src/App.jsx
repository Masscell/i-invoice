import { useMemo, useState } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import InvoiceDetailPage from "./components/InvoiceDetailPage";
import InvoiceFormDrawer from "./components/InvoiceFormDrawer";
import InvoiceListPage from "./components/InvoiceListPage";
import portraitImage from "./assets/portrait.jpg";
import { useInvoices } from "./state/InvoiceContext";
import { useTheme } from "./state/ThemeContext";

function LogoMark() {
  return (
    <div className="logo-mark" aria-hidden="true">
      <div className="logo-mark__shape">
        <svg viewBox="0 0 104 104" focusable="false">
          <rect width="104" height="104" rx="24" fill="#7C5DFA" />
          <path
            d="M0 52c0-9.941 8.059-18 18-18h86v46c0 13.255-10.745 24-24 24H0V52Z"
            fill="#9277FF"
          />
          <circle cx="52" cy="52" r="20" fill="#FFFFFF" />
          <path d="M42 31 52 51 62 31" fill="#7C5DFA" />
        </svg>
      </div>
    </div>
  );
}

function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      className="icon-button"
      onClick={toggleTheme}
      aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
      title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
    >
      {theme === "dark" ? (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M12 18.5a1 1 0 0 1 1 1V22a1 1 0 1 1-2 0v-2.5a1 1 0 0 1 1-1Zm0-17a1 1 0 0 1 1 1V5a1 1 0 1 1-2 0V2.5a1 1 0 0 1 1-1ZM4.58 18a1 1 0 0 1 1.41 0l1.77 1.77a1 1 0 1 1-1.41 1.41l-1.77-1.77a1 1 0 0 1 0-1.41Zm13.66 0a1 1 0 0 1 1.41 1.41l-1.77 1.77a1 1 0 1 1-1.41-1.41L18.24 18ZM2 11a1 1 0 1 1 0 2H-.5a1 1 0 0 1 0-2H2Zm22.5 0a1 1 0 0 1 0 2H22a1 1 0 1 1 0-2h2.5ZM6.35 2.82a1 1 0 0 1 1.41 1.41L5.99 6a1 1 0 1 1-1.41-1.41l1.77-1.77Zm11.3 0 1.77 1.77A1 1 0 1 1 18.01 6l-1.77-1.77a1 1 0 1 1 1.41-1.41ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Z"
            fill="currentColor"
          />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M20.3 15.7A8.5 8.5 0 0 1 9.2 4.6a.75.75 0 0 0-.94-.94A9.99 9.99 0 1 0 20.94 16.64a.75.75 0 0 0-.64-.94Z"
            fill="currentColor"
          />
        </svg>
      )}
    </button>
  );
}

function AppSidebar() {
  return (
    <header className="app-sidebar">
      <div className="app-sidebar__brand">
        <LogoMark />
      </div>
      <div className="app-sidebar__actions">
        <ThemeToggle />
        <div className="avatar-shell">
          <img
            className="avatar-pill"
            src={portraitImage}
            alt="Profile"
          />
        </div>
      </div>
    </header>
  );
}

export default function App() {
  const location = useLocation();
  const { invoices, getInvoiceById } = useInvoices();
  const [editorState, setEditorState] = useState(null);

  const editingInvoice = useMemo(() => {
    if (!editorState?.invoiceId) {
      return null;
    }

    return getInvoiceById(editorState.invoiceId) ?? null;
  }, [editorState, getInvoiceById]);

  const openCreateDrawer = () => {
    setEditorState({ mode: "create", invoiceId: null });
  };

  const openEditDrawer = (invoiceId) => {
    setEditorState({ mode: "edit", invoiceId });
  };

  const closeDrawer = () => {
    setEditorState(null);
  };

  return (
    <div className="app-frame">
      <AppSidebar />
      <div className="app-content">
        <Routes>
          <Route
            path="/"
            element={
              <InvoiceListPage
                invoices={invoices}
                onCreateInvoice={openCreateDrawer}
              />
            }
          />
          <Route
            path="/invoice/:invoiceId"
            element={
              <InvoiceDetailPage
                onEditInvoice={openEditDrawer}
              />
            }
          />
        </Routes>
      </div>

      <InvoiceFormDrawer
        key={`${editorState?.mode ?? "closed"}-${editingInvoice?.id ?? "new"}-${location.pathname}`}
        open={Boolean(editorState)}
        mode={editorState?.mode ?? "create"}
        invoice={editingInvoice}
        onClose={closeDrawer}
      />
    </div>
  );
}
