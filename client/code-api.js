export async function requestCode(values, fallbackMessage) {
  const response = await fetch("/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(values),
  });
  const body = await response.json();
  if (!response.ok) {
    throw new Error(body.error || fallbackMessage);
  }
  return body.code;
}
