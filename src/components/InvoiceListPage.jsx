import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import emptyIllustration from "../assets/illustration-empty.svg";
import FilterMenu from "./FilterMenu";
import StatusBadge from "./StatusBadge";
import { formatCurrency, formatDate } from "../lib/invoiceUtils";

function EmptyIllustration() {
  return (
    <img className="empty-state__art" src={emptyIllustration} alt="" />
  );
}

function InvoiceCard({ invoice }) {
  return (
    <Link className="invoice-card" to={`/invoice/${invoice.id}`}>
      <div className="invoice-card__id">
        <span>#</span>
        {invoice.id}
      </div>
      <p className="invoice-card__due">Due {formatDate(invoice.paymentDue)}</p>
      <p className="invoice-card__client">{invoice.clientName}</p>
      <p className="invoice-card__amount">{formatCurrency(invoice.total)}</p>
      <div className="invoice-card__status">
        <StatusBadge status={invoice.status} />
        <svg viewBox="0 0 8 14" aria-hidden="true">
          <path
            d="m1.5 1.5 4.5 5.5-4.5 5.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </Link>
  );
}

export default function InvoiceListPage({ invoices, onCreateInvoice }) {
  const [selectedStatuses, setSelectedStatuses] = useState([]);

  const filteredInvoices = useMemo(() => {
    if (selectedStatuses.length === 0) {
      return invoices;
    }

    return invoices.filter((invoice) => selectedStatuses.includes(invoice.status));
  }, [invoices, selectedStatuses]);

  const toggleStatus = (value) => {
    setSelectedStatuses((currentStatuses) =>
      currentStatuses.includes(value)
        ? currentStatuses.filter((status) => status !== value)
        : [...currentStatuses, value],
    );
  };

  const countLabel =
    invoices.length === 0
      ? "No invoices"
      : filteredInvoices.length === 1
        ? "1 invoice"
        : `${filteredInvoices.length} invoices`;

  const showingTrueEmptyState = invoices.length === 0;

  return (
    <section className="page page--list">
      <div className="page-header">
        <div>
          <h1>Invoices</h1>
          <p>{countLabel}</p>
        </div>

        <div className="page-header__actions">
          <FilterMenu
            selectedStatuses={selectedStatuses}
            onChange={toggleStatus}
          />
          <button
            type="button"
            className="primary-button page-header__new"
            onClick={onCreateInvoice}
          >
            <span className="primary-button__plus">+</span>
            <span className="page-header__new-mobile">New</span>
            <span className="page-header__new-desktop">New Invoice</span>
          </button>
        </div>
      </div>

      {filteredInvoices.length > 0 ? (
        <div className="invoice-list" aria-live="polite">
          {filteredInvoices.map((invoice) => (
            <InvoiceCard key={invoice.id} invoice={invoice} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <EmptyIllustration />
          <h2>{showingTrueEmptyState ? "There is nothing here" : "No invoices found"}</h2>
          <p>
            {showingTrueEmptyState ? (
              <>
                Create an invoice by clicking the{" "}
                <strong>New Invoice</strong> button and get started
              </>
            ) : (
              "Try changing the selected status filters or create a new invoice."
            )}
          </p>
        </div>
      )}
    </section>
  );
}
