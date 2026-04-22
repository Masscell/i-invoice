import { useEffect, useMemo, useRef, useState } from "react";
import {
  buildInvoicePayload,
  createEmptyInvoice,
  invoiceToFormValues,
  validateInvoice,
} from "../lib/invoiceUtils";
import { useFocusTrap } from "../hooks/useFocusTrap";
import { useInvoices } from "../state/InvoiceContext";

function createUiId() {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }

  return `item-${Math.random().toString(36).slice(2, 10)}`;
}

function Field({
  id,
  label,
  value,
  onChange,
  placeholder,
  error,
  type = "text",
  min,
}) {
  return (
    <label className={`form-field ${error ? "form-field--error" : ""}`} htmlFor={id}>
      <span className="form-field__label">
        {label}
        {error ? <span className="form-field__error-text">{error}</span> : null}
      </span>
      <input
        id={id}
        type={type}
        value={value}
        min={min}
        placeholder={placeholder}
        onChange={onChange}
        aria-invalid={Boolean(error)}
      />
    </label>
  );
}

function SelectField({ id, label, value, onChange, error }) {
  return (
    <label className={`form-field ${error ? "form-field--error" : ""}`} htmlFor={id}>
      <span className="form-field__label">
        {label}
        {error ? <span className="form-field__error-text">{error}</span> : null}
      </span>
      <select id={id} value={value} onChange={onChange} aria-invalid={Boolean(error)}>
        <option value="1">Net 1 Day</option>
        <option value="7">Net 7 Days</option>
        <option value="14">Net 14 Days</option>
        <option value="30">Net 30 Days</option>
      </select>
    </label>
  );
}

function updateNestedValue(source, path, nextValue) {
  const [firstKey, secondKey] = path.split(".");

  if (secondKey) {
    return {
      ...source,
      [firstKey]: {
        ...source[firstKey],
        [secondKey]: nextValue,
      },
    };
  }

  return {
    ...source,
    [firstKey]: nextValue,
  };
}

function getTitle(mode, invoice) {
  if (mode === "create") {
    return "New Invoice";
  }

  return `Edit #${invoice?.id ?? ""}`;
}

export default function InvoiceFormDrawer({ open, mode, invoice, onClose }) {
  const panelRef = useRef(null);
  const { invoices, createInvoice, updateInvoice } = useInvoices();
  const [formValues, setFormValues] = useState(createEmptyInvoice);
  const [errors, setErrors] = useState({});

  useFocusTrap(panelRef, open, onClose);

  useEffect(() => {
    if (!open) {
      return;
    }

    setFormValues(invoiceToFormValues(invoice));
    setErrors({});
    document.body.classList.add("body-lock");

    return () => {
      document.body.classList.remove("body-lock");
    };
  }, [invoice, open]);

  const title = useMemo(() => getTitle(mode, invoice), [invoice, mode]);

  if (!open) {
    return null;
  }

  const handleFieldChange = (path) => (event) => {
    setFormValues((currentValues) =>
      updateNestedValue(currentValues, path, event.target.value),
    );
  };

  const handleItemChange = (itemId, key) => (event) => {
    const nextValue = event.target.value;
    setFormValues((currentValues) => ({
      ...currentValues,
      items: currentValues.items.map((item) =>
        item.id === itemId ? { ...item, [key]: nextValue } : item,
      ),
    }));
  };

  const addItem = () => {
    setFormValues((currentValues) => ({
      ...currentValues,
      items: [
        ...currentValues.items,
        {
          id: createUiId(),
          name: "",
          quantity: "1",
          price: "0",
        },
      ],
    }));
  };

  const removeItem = (itemId) => {
    setFormValues((currentValues) => ({
      ...currentValues,
      items: currentValues.items.filter((item) => item.id !== itemId),
    }));
  };

  const handleSubmit = (submission) => {
    const validationErrors = validateInvoice(formValues);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const nextStatus =
      submission === "draft"
        ? "draft"
        : invoice?.status === "paid"
          ? "paid"
          : "pending";

    const existingIds = new Set(invoices.map((currentInvoice) => currentInvoice.id));
    if (invoice?.id) {
      existingIds.delete(invoice.id);
    }

    const payload = buildInvoicePayload(
      formValues,
      invoice,
      nextStatus,
      existingIds,
    );

    if (mode === "create") {
      createInvoice(payload);
    } else {
      updateInvoice(payload);
    }

    onClose();
  };

  return (
    <div
      className="drawer-shell"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <aside
        className="drawer"
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="invoice-drawer-title"
      >
        <form
          className="invoice-form"
          onSubmit={(event) => {
            event.preventDefault();
          }}
        >
          <header className="invoice-form__header">
            <button
              type="button"
              className="back-link back-link--mobile"
              onClick={onClose}
            >
              <svg viewBox="0 0 8 14" aria-hidden="true">
                <path
                  d="M6.5 1.5 2 7l4.5 5.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>Back</span>
            </button>
            <h2 id="invoice-drawer-title">{title}</h2>
          </header>

          <div className="invoice-form__section">
            <h3>Bill From</h3>
            <Field
              id="sender-street"
              label="Street Address"
              value={formValues.senderAddress.street}
              onChange={handleFieldChange("senderAddress.street")}
              error={errors["senderAddress.street"]}
            />
            <div className="form-grid form-grid--triple">
              <Field
                id="sender-city"
                label="City"
                value={formValues.senderAddress.city}
                onChange={handleFieldChange("senderAddress.city")}
                error={errors["senderAddress.city"]}
              />
              <Field
                id="sender-post-code"
                label="Post Code"
                value={formValues.senderAddress.postCode}
                onChange={handleFieldChange("senderAddress.postCode")}
                error={errors["senderAddress.postCode"]}
              />
              <Field
                id="sender-country"
                label="Country"
                value={formValues.senderAddress.country}
                onChange={handleFieldChange("senderAddress.country")}
                error={errors["senderAddress.country"]}
              />
            </div>
          </div>

          <div className="invoice-form__section">
            <h3>Bill To</h3>
            <Field
              id="client-name"
              label="Client's Name"
              value={formValues.clientName}
              onChange={handleFieldChange("clientName")}
              error={errors.clientName}
            />
            <Field
              id="client-email"
              label="Client's Email"
              type="email"
              placeholder="client@example.com"
              value={formValues.clientEmail}
              onChange={handleFieldChange("clientEmail")}
              error={errors.clientEmail}
            />
            <Field
              id="client-street"
              label="Street Address"
              value={formValues.clientAddress.street}
              onChange={handleFieldChange("clientAddress.street")}
              error={errors["clientAddress.street"]}
            />
            <div className="form-grid form-grid--triple">
              <Field
                id="client-city"
                label="City"
                value={formValues.clientAddress.city}
                onChange={handleFieldChange("clientAddress.city")}
                error={errors["clientAddress.city"]}
              />
              <Field
                id="client-post-code"
                label="Post Code"
                value={formValues.clientAddress.postCode}
                onChange={handleFieldChange("clientAddress.postCode")}
                error={errors["clientAddress.postCode"]}
              />
              <Field
                id="client-country"
                label="Country"
                value={formValues.clientAddress.country}
                onChange={handleFieldChange("clientAddress.country")}
                error={errors["clientAddress.country"]}
              />
            </div>

            <div className="form-grid form-grid--double">
              <Field
                id="invoice-date"
                label="Invoice Date"
                type="date"
                value={formValues.createdAt}
                onChange={handleFieldChange("createdAt")}
                error={errors.createdAt}
              />
              <SelectField
                id="payment-terms"
                label="Payment Terms"
                value={formValues.paymentTerms}
                onChange={handleFieldChange("paymentTerms")}
                error={errors.paymentTerms}
              />
            </div>

            <Field
              id="project-description"
              label="Project Description"
              value={formValues.description}
              onChange={handleFieldChange("description")}
              error={errors.description}
            />
          </div>

          <div className="invoice-form__section">
            <div className="invoice-form__items-header">
              <h3>Item List</h3>
              {errors.items ? <p className="form-summary-error">{errors.items}</p> : null}
            </div>
            <div className="line-item-list">
              {formValues.items.map((item, index) => (
                <div key={item.id} className="line-item">
                  <Field
                    id={`item-name-${item.id}`}
                    label="Item Name"
                    value={item.name}
                    onChange={handleItemChange(item.id, "name")}
                    error={errors[`items.${index}.name`]}
                  />
                  <div className="line-item__grid">
                    <Field
                      id={`item-qty-${item.id}`}
                      label="Qty."
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={handleItemChange(item.id, "quantity")}
                      error={errors[`items.${index}.quantity`]}
                    />
                    <Field
                      id={`item-price-${item.id}`}
                      label="Price"
                      type="number"
                      min="0.01"
                      value={item.price}
                      onChange={handleItemChange(item.id, "price")}
                      error={errors[`items.${index}.price`]}
                    />
                    <div className="line-item__total">
                      <span>Total</span>
                      <strong>
                        {(
                          (Number(item.quantity) || 0) * (Number(item.price) || 0)
                        ).toFixed(2)}
                      </strong>
                    </div>
                    <button
                      type="button"
                      className="icon-button icon-button--danger"
                      onClick={() => removeItem(item.id)}
                      aria-label={`Remove ${item.name || "line item"}`}
                    >
                      <svg viewBox="0 0 16 16" aria-hidden="true">
                        <path
                          d="M4 4l8 8M12 4 4 12"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <button type="button" className="secondary-button" onClick={addItem}>
              + Add New Item
            </button>
          </div>

          <footer className="invoice-form__footer">
            <button type="button" className="ghost-button" onClick={onClose}>
              {mode === "create" ? "Discard" : "Cancel"}
            </button>
            <div className="invoice-form__footer-actions">
              {mode === "create" || invoice?.status === "draft" ? (
                <button
                  type="button"
                  className="neutral-button"
                  onClick={() => handleSubmit("draft")}
                >
                  Save as Draft
                </button>
              ) : null}
              <button
                type="button"
                className="primary-button"
                onClick={() =>
                  handleSubmit(
                    mode === "edit" && invoice?.status && invoice.status !== "draft"
                      ? "current"
                      : "pending",
                  )
                }
              >
                {mode === "create" || invoice?.status === "draft"
                  ? "Save & Send"
                  : "Save Changes"}
              </button>
            </div>
          </footer>
        </form>
      </aside>
    </div>
  );
}
