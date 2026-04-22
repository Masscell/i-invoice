import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
} from "react";
import { seedInvoices } from "../data/seedInvoices";

const InvoiceContext = createContext(null);
const STORAGE_KEY = "invoice-app-records-v1";
const UNDO_STORAGE_KEY = "invoice-app-undo-snapshot-v1";

function invoiceReducer(state, action) {
  switch (action.type) {
    case "create":
      return [action.payload, ...state];
    case "update":
      return state.map((invoice) =>
        invoice.id === action.payload.id ? action.payload : invoice,
      );
    case "delete":
      return state.filter((invoice) => invoice.id !== action.payload);
    case "markPaid":
      return state.map((invoice) =>
        invoice.id === action.payload
          ? { ...invoice, status: "paid" }
          : invoice,
      );
    case "replace":
      return action.payload;
    default:
      return state;
  }
}

function initializeInvoices() {
  if (typeof window === "undefined") {
    return seedInvoices;
  }

  const storedInvoices = window.localStorage.getItem(STORAGE_KEY);

  if (!storedInvoices) {
    return seedInvoices;
  }

  try {
    const parsedInvoices = JSON.parse(storedInvoices);
    return Array.isArray(parsedInvoices) ? parsedInvoices : seedInvoices;
  } catch (error) {
    console.error("Failed to parse invoices from localStorage.", error);
    return seedInvoices;
  }
}

function initializeUndoSnapshot() {
  if (typeof window === "undefined") {
    return null;
  }

  const storedSnapshot = window.localStorage.getItem(UNDO_STORAGE_KEY);

  if (!storedSnapshot) {
    return null;
  }

  try {
    const parsedSnapshot = JSON.parse(storedSnapshot);
    return Array.isArray(parsedSnapshot) ? parsedSnapshot : null;
  } catch (error) {
    console.error("Failed to parse undo snapshot from localStorage.", error);
    return null;
  }
}

export function InvoiceProvider({ children }) {
  const [invoices, dispatch] = useReducer(invoiceReducer, [], initializeInvoices);
  const [undoSnapshot, setUndoSnapshot] = useState(initializeUndoSnapshot);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(invoices));
  }, [invoices]);

  useEffect(() => {
    if (undoSnapshot) {
      window.localStorage.setItem(UNDO_STORAGE_KEY, JSON.stringify(undoSnapshot));
    } else {
      window.localStorage.removeItem(UNDO_STORAGE_KEY);
    }
  }, [undoSnapshot]);

  const value = useMemo(
    () => ({
      invoices,
      getInvoiceById: (invoiceId) =>
        invoices.find((invoice) => invoice.id === invoiceId),
      createInvoice: (invoice) => dispatch({ type: "create", payload: invoice }),
      updateInvoice: (invoice) => dispatch({ type: "update", payload: invoice }),
      deleteInvoice: (invoiceId) => dispatch({ type: "delete", payload: invoiceId }),
      markInvoiceAsPaid: (invoiceId) =>
        dispatch({ type: "markPaid", payload: invoiceId }),
      resetInvoicesToEmpty: () => {
        setUndoSnapshot(invoices);
        dispatch({ type: "replace", payload: [] });
      },
      undoInvoiceReset: () => {
        if (!undoSnapshot) {
          return;
        }

        dispatch({ type: "replace", payload: undoSnapshot });
        setUndoSnapshot(null);
      },
      canUndoInvoiceReset: Boolean(undoSnapshot),
    }),
    [invoices, undoSnapshot],
  );

  return (
    <InvoiceContext.Provider value={value}>
      {children}
    </InvoiceContext.Provider>
  );
}

export function useInvoices() {
  const context = useContext(InvoiceContext);

  if (!context) {
    throw new Error("useInvoices must be used inside InvoiceProvider");
  }

  return context;
}
