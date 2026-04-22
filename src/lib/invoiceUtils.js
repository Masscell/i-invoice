const REQUIRED_PATHS = [
  "senderAddress.street",
  "senderAddress.city",
  "senderAddress.postCode",
  "senderAddress.country",
  "clientName",
  "clientEmail",
  "clientAddress.street",
  "clientAddress.city",
  "clientAddress.postCode",
  "clientAddress.country",
  "createdAt",
  "paymentTerms",
  "description",
];

function createUid() {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }

  return `id-${Math.random().toString(36).slice(2, 10)}`;
}

export function formatCurrency(amount) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(dateString) {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(dateString));
}

export function createEmptyInvoice() {
  return {
    createdAt: new Date().toISOString().slice(0, 10),
    paymentTerms: "30",
    description: "",
    clientName: "",
    clientEmail: "",
    senderAddress: {
      street: "",
      city: "",
      postCode: "",
      country: "",
    },
    clientAddress: {
      street: "",
      city: "",
      postCode: "",
      country: "",
    },
    items: [
      {
        id: createUid(),
        name: "",
        quantity: "1",
        price: "0",
      },
    ],
  };
}

export function invoiceToFormValues(invoice) {
  if (!invoice) {
    return createEmptyInvoice();
  }

  return {
    createdAt: invoice.createdAt,
    paymentTerms: String(invoice.paymentTerms),
    description: invoice.description,
    clientName: invoice.clientName,
    clientEmail: invoice.clientEmail,
    senderAddress: { ...invoice.senderAddress },
    clientAddress: { ...invoice.clientAddress },
    items: invoice.items.map((item) => ({
      id: item.id ?? createUid(),
      name: item.name,
      quantity: String(item.quantity),
      price: String(item.price),
    })),
  };
}

export function createInvoiceId(existingIds) {
  let nextId = "";

  while (!nextId || existingIds.has(nextId)) {
    const letters = Array.from({ length: 2 }, () =>
      String.fromCharCode(65 + Math.floor(Math.random() * 26)),
    ).join("");
    const numbers = Array.from({ length: 4 }, () =>
      Math.floor(Math.random() * 10),
    ).join("");
    nextId = `${letters}${numbers}`;
  }

  return nextId;
}

export function validateInvoice(formValues) {
  const errors = {};

  REQUIRED_PATHS.forEach((path) => {
    const value = readByPath(formValues, path);
    if (String(value ?? "").trim() === "") {
      errors[path] = "Can't be empty";
    }
  });

  if (
    formValues.clientEmail.trim() &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formValues.clientEmail)
  ) {
    errors.clientEmail = "Enter a valid email address";
  }

  if (!Array.isArray(formValues.items) || formValues.items.length === 0) {
    errors.items = "Add at least one item";
  } else {
    formValues.items.forEach((item, index) => {
      if (!item.name.trim()) {
        errors[`items.${index}.name`] = "Required";
      }

      const quantity = Number(item.quantity);
      const price = Number(item.price);

      if (!Number.isFinite(quantity) || quantity <= 0) {
        errors[`items.${index}.quantity`] = "Must be greater than 0";
      }

      if (!Number.isFinite(price) || price <= 0) {
        errors[`items.${index}.price`] = "Must be greater than 0";
      }
    });
  }

  return errors;
}

export function buildInvoicePayload(formValues, existingInvoice, status, existingIds) {
  const normalizedItems = formValues.items.map((item) => {
    const quantity = Number(item.quantity);
    const price = Number(item.price);

    return {
      id: item.id ?? createUid(),
      name: item.name.trim(),
      quantity,
      price,
      total: quantity * price,
    };
  });

  const total = normalizedItems.reduce((sum, item) => sum + item.total, 0);
  const paymentTerms = Number(formValues.paymentTerms);
  const paymentDue = addDays(formValues.createdAt, paymentTerms);

  return {
    id: existingInvoice?.id ?? createInvoiceId(existingIds),
    createdAt: formValues.createdAt,
    paymentDue,
    description: formValues.description.trim(),
    paymentTerms,
    clientName: formValues.clientName.trim(),
    clientEmail: formValues.clientEmail.trim(),
    status,
    senderAddress: trimAddress(formValues.senderAddress),
    clientAddress: trimAddress(formValues.clientAddress),
    items: normalizedItems,
    total,
  };
}

function trimAddress(address) {
  return {
    street: address.street.trim(),
    city: address.city.trim(),
    postCode: address.postCode.trim(),
    country: address.country.trim(),
  };
}

function addDays(dateString, days) {
  const date = new Date(dateString);
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

function readByPath(source, path) {
  return path.split(".").reduce((value, key) => value?.[key], source);
}
