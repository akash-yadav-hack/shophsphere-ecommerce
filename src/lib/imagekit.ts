export async function uploadReviewImage(file: File) {
  const publicKey = process.env.IMAGEKIT_PUBLIC_KEY;
  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;
  const urlEndpoint = process.env.IMAGEKIT_URL_ENDPOINT;

  if (!publicKey || !privateKey || !urlEndpoint) {
    throw new Error(
      "ImageKit env vars are missing. Set IMAGEKIT_PUBLIC_KEY, IMAGEKIT_PRIVATE_KEY, IMAGEKIT_URL_ENDPOINT.",
    );
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  const base64 = bytes.toString("base64");
  const fileName = file.name || `review-${Date.now()}`;

  const auth = Buffer.from(`${privateKey}:`).toString("base64");
  const body = new FormData();
  body.append("file", base64);
  body.append("fileName", fileName);
  body.append("folder", "/ecommerce/reviews");

  const res = await fetch("https://upload.imagekit.io/api/v1/files/upload", {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
    },
    body,
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`ImageKit upload failed: ${res.status} ${text}`);
  }

  const data = (await res.json()) as { url?: string };
  if (!data.url) throw new Error("ImageKit upload did not return a URL");
  return data.url;
}
