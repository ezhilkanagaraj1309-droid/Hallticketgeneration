const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || (import.meta.env.DEV ? 'http://localhost:8080/api/seats' : '/api/seats');

async function parseResponse(response) {
  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { message: text };
    }
  }

  if (!response.ok) {
    const errorMessage =
      (data && (data.error || data.message)) ||
      `Request failed with status ${response.status}`;
    throw new Error(errorMessage);
  }

  return data;
}

export async function findSeatsByRegisterNumber(registerNumber) {
  const encoded = encodeURIComponent(registerNumber.trim());
  const response = await fetch(`${API_BASE_URL}/${encoded}`);
  return parseResponse(response);
}

export async function fetchAllSeats() {
  const response = await fetch(API_BASE_URL);
  return parseResponse(response);
}

export async function addSingleSeat(seatData) {
  const response = await fetch(API_BASE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(seatData)
  });
  return parseResponse(response);
}

export async function uploadSeatsCsv(file) {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(`${API_BASE_URL}/upload`, {
    method: 'POST',
    body: formData
  });
  return parseResponse(response);
}

export async function generateSeatsRange(rangeData) {
  const response = await fetch(`${API_BASE_URL}/generate-range`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(rangeData)
  });
  return parseResponse(response);
}

export async function deleteSeatById(id) {
  const response = await fetch(`${API_BASE_URL}/${id}`, {
    method: 'DELETE'
  });
  return parseResponse(response);
}
