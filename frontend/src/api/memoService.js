const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5146/api";

const readError = async (response, fallback) => {
  const error = await response.json().catch(() => null);

  console.error(fallback, error);

  return (
    error?.message ||
    error?.title ||
    (error?.errors ? Object.values(error.errors).flat().join(" ") : null) ||
    fallback
  );
};

const requestJson = async (url, options = {}, fallback = "Request failed.") => {
  const response = await fetch(url, {
    credentials: "include",
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(options.headers || {}),
    },
  });

  if (!response.ok) {
    throw new Error(await readError(response, fallback));
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
};

export const createMemo = async (payload) => {
  return requestJson(
    `${API_BASE_URL}/memos`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
    "Unable to create memo."
  );
};

export const searchMemoUsers = async (query = "") => {
  return requestJson(
    `${API_BASE_URL}/memo-users/search?q=${encodeURIComponent(query)}`,
    {
      method: "GET",
    },
    "Unable to search users."
  );
};

export const getMyPendingMemos = async (userId) => {
  if (!userId) return [];

  return requestJson(
    `${API_BASE_URL}/memos/pending/${encodeURIComponent(userId)}`,
    {
      method: "GET",
    },
    "Unable to load pending memos."
  );
};

export const getMyCreatedMemos = async (userId) => {
  if (!userId) return [];

  return requestJson(
    `${API_BASE_URL}/memos/created-by/${encodeURIComponent(userId)}`,
    {
      method: "GET",
    },
    "Unable to load created memos."
  );
};

export const getReturnedToMakerMemos = async (userId) => {
  if (!userId) return [];

  return requestJson(
    `${API_BASE_URL}/memos/returned-to-maker/${encodeURIComponent(userId)}`,
    {
      method: "GET",
    },
    "Unable to load returned memos."
  );
};

export const getExecutiveApprovedMemos = async () => {
  return requestJson(
    `${API_BASE_URL}/memos/executive-approved`,
    {
      method: "GET",
    },
    "Unable to load executive approved memos."
  );
};

export const getAllMyMemos = async (userId) => {
  if (!userId) return [];

  return requestJson(
    `${API_BASE_URL}/memos?userId=${encodeURIComponent(userId)}`,
    {
      method: "GET",
    },
    "Unable to load memos."
  );
};

export const getMemoById = async (memoId) => {
  return requestJson(
    `${API_BASE_URL}/memos/${encodeURIComponent(memoId)}`,
    {
      method: "GET",
    },
    "Unable to load memo."
  );
};

export const approveMemo = async (memoId, payload) => {
  return requestJson(
    `${API_BASE_URL}/memos/${encodeURIComponent(memoId)}/approve`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
    "Unable to approve memo."
  );
};

export const revertMemo = async (memoId, payload) => {
  return requestJson(
    `${API_BASE_URL}/memos/${encodeURIComponent(memoId)}/revert`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
    "Unable to revert memo."
  );
};

export const vetoMemo = async (memoId, payload) => {
  return requestJson(
    `${API_BASE_URL}/memos/${encodeURIComponent(memoId)}/veto`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
    "Unable to veto memo."
  );
};

export const resubmitMemo = async (memoId, payload) => {
  return requestJson(
    `${API_BASE_URL}/memos/${encodeURIComponent(memoId)}/resubmit`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
    "Unable to resubmit memo."
  );
};