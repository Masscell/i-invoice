import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import DeleteModal from "./DeleteModal";
import StatusBadge from "./StatusBadge";
import { formatCurrency, formatDate } from "../lib/invoiceUtils";
import { useInvoices } from "../state/InvoiceContext";

function AddressBlock({ title, children }) {
  return (
    <div className="detail-block">
      <p className="detail-block__label">{title}</p>
      <div className="detail-block__body">{children}</div>
    </div>
  );
}

export default function InvoiceDetailPage({ onEditInvoice }) {
  const navigate = useNavigate();
  const { invoiceId } = useParams();
  const { getInvoiceById, deleteInvoice, markInvoiceAsPaid } = useInvoices();
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const invoice = getInvoiceById(invoiceId);

  useEffect(() => {
    if (!invoice) {
      navigate("/", { replace: true });
    }
  }, [invoice, navigate]);

  if (!invoice) {
    return null;
  }

  const canMarkPaid = invoice.status === "pending";

  const handleDelete = () => {
    deleteInvoice(invoice.id);
    navigate("/", { replace: true });
  };

  return (
    <>
      <section className="page page--detail">
        <Link to="/" className="back-link">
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
          <span>Go back</span>
        </Link>

        <div className="detail-status-card">
          <div className="detail-status-card__status">
            <p>Status</p>
            <StatusBadge status={invoice.status} />
          </div>

          <div className="detail-status-card__actions detail-status-card__actions--desktop">
            <button
              type="button"
              className="ghost-button"
              onClick={() => onEditInvoice(invoice.id)}
            >
              Edit
            </button>
            <button
              type="button"
              className="danger-button danger-button--soft"
              onClick={() => setShowDeleteModal(true)}
            >
              Delete
            </button>
            {canMarkPaid ? (
              <button
                type="button"
                className="primary-button"
                onClick={() => markInvoiceAsPaid(invoice.id)}
              >
                Mark as Paid
              </button>
            ) : null}
          </div>
        </div>

        <article className="detail-card">
          <div className="detail-card__top">
            <div>
              <h1 className="detail-card__id">
                <span>#</span>
                {invoice.id}
              </h1>
              <p className="detail-card__description">{invoice.description}</p>
            </div>

            <address className="detail-card__address">
              <p>{invoice.senderAddress.street}</p>
              <p>{invoice.senderAddress.city}</p>
              <p>{invoice.senderAddress.postCode}</p>
              <p>{invoice.senderAddress.country}</p>
            </address>
          </div>

          <div className="detail-grid">
            <AddressBlock title="Invoice Date">
              <p className="detail-strong">{formatDate(invoice.createdAt)}</p>
            </AddressBlock>

            <AddressBlock title="Bill To">
              <p className="detail-strong">{invoice.clientName}</p>
              <p>{invoice.clientAddress.street}</p>
              <p>{invoice.clientAddress.city}</p>
              <p>{invoice.clientAddress.postCode}</p>
              <p>{invoice.clientAddress.country}</p>
            </AddressBlock>

            <AddressBlock title="Payment Due">
              <p className="detail-strong">{formatDate(invoice.paymentDue)}</p>
            </AddressBlock>

            <AddressBlock title="Sent to">
              <p className="detail-strong">{invoice.clientEmail}</p>
            </AddressBlock>
          </div>

          <div className="detail-items">
            <div className="detail-items__head">
              <span>Item Name</span>
              <span>QTY.</span>
              <span>Price</span>
              <span>Total</span>
            </div>

            <div className="detail-items__body">
              {invoice.items.map((item) => (
                <div key={item.id} className="detail-items__row">
                  <div className="detail-items__name">
                    <strong>{item.name}</strong>
                    <span>
                      {item.quantity} x {formatCurrency(item.price)}
                    </span>
                  </div>
                  <span>{item.quantity}</span>
                  <span>{formatCurrency(item.price)}</span>
                  <strong>{formatCurrency(item.total)}</strong>
                </div>
              ))}
            </div>

            <div className="detail-items__footer">
              <span>Amount Due</span>
              <strong>{formatCurrency(invoice.total)}</strong>
            </div>
          </div>
        </article>
      </section>

      <div className="sticky-action-bar">
        <button
          type="button"
          className="ghost-button"
          onClick={() => onEditInvoice(invoice.id)}
        >
          Edit
        </button>
        <button
          type="button"
          className="danger-button danger-button--soft"
          onClick={() => setShowDeleteModal(true)}
        >
          Delete
        </button>
        {canMarkPaid ? (
          <button
            type="button"
            className="primary-button"
            onClick={() => markInvoiceAsPaid(invoice.id)}
          >
            Mark as Paid
          </button>
        ) : null}
      </div>

      <DeleteModal
        invoiceId={invoice.id}
        open={showDeleteModal}
        onCancel={() => setShowDeleteModal(false)}
        onConfirm={handleDelete}
      />
    </>
  );
}
