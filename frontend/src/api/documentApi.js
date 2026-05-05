import api from "./axios";

const appendIfValue = (formData, key, value) => {
  if (value !== undefined && value !== null) {
    formData.append(key, value);
  }
};

const buildDocumentFormData = (payload = {}) => {
  const formData = new FormData();

  formData.append("Title", payload.title || "");
  formData.append("Document_Type", payload.document_type || "");
  formData.append("Description", payload.description || "");

  formData.append("Uploader_Name", payload.uploader_name || "");
  formData.append("Uploader_Email", payload.uploader_email || "");
  formData.append("Position", payload.position || "");

  formData.append("Department_Id", String(payload.department_id || ""));

  appendIfValue(formData, "LetterType", payload.letter_type || "");
  appendIfValue(formData, "Subject", payload.subject || "");
  appendIfValue(formData, "DocumentDate", payload.document_date || "");
  appendIfValue(formData, "Priority", payload.priority || "");
  appendIfValue(formData, "Status", payload.status || "");
  appendIfValue(formData, "FiscalYear", payload.fiscal_year || "");
  appendIfValue(formData, "ReferenceNumber", payload.reference_number || "");
  appendIfValue(formData, "Tags", payload.tags || "");

  if (payload.file) {
    formData.append("File", payload.file);
  }

  return formData;
};

export const getDocuments = async () => {
  const res = await api.get("/documents");
  return res.data;
};

export const createDocument = async (payload) => {
  const formData = buildDocumentFormData(payload);

  const res = await api.post("/documents", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  return res.data;
};

export const updateDocument = async (id, payload) => {
  const formData = buildDocumentFormData(payload);

  const res = await api.put(`/documents/${id}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  return res.data;
};

export const approveDocument = async (id, remarks = "") => {
  const res = await api.post(`/documents/${id}/approve`, { remarks });
  return res.data;
};

export const rejectDocument = async (id, remarks = "") => {
  const res = await api.post(`/documents/${id}/reject`, { remarks });
  return res.data;
};

export const deleteDocument = async (id) => {
  const res = await api.delete(`/documents/${id}`);
  return res.data;
};

export const getDocumentBlob = async (id) => {
  const res = await api.get(`/documents/${id}/blob`, {
    responseType: "blob",
  });

  return res.data;
};

export const getDocumentDownloadBlob = async (id) => {
  const res = await api.get(`/documents/${id}/download`, {
    responseType: "blob",
  });

  return res.data;
};

export const downloadDocumentFile = async (id, fileName = "document") => {
  const blob = await getDocumentDownloadBlob(id);
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = fileName || "document";
  document.body.appendChild(a);
  a.click();
  a.remove();

  URL.revokeObjectURL(url);
};

export const getDocumentViews = async (id) => {
  const res = await api.get(`/documents/${id}/views`);
  return res.data;
};