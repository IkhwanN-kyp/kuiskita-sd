import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { quranTracks } from "../src/data/quranTracks.js";

const trackIds = new Set(quranTracks.map(track => track.id));

export default async function streamQuranAudio(request, response) {
  if (request.method !== "GET") {
    response.writeHead(405, { Allow: "GET" }).end();
    return;
  }

  const id = new URL(request.url, "http://localhost").searchParams.get("id");
  if (!trackIds.has(id)) {
    response.writeHead(404).end();
    return;
  }

  const controller = new AbortController();
  const abort = () => controller.abort();
  response.once("close", abort);
  const timeout = setTimeout(abort, 25_000);
  try {
    const upstream = await fetch(`https://drive.usercontent.google.com/download?export=download&id=${id}`, {
      headers: request.headers.range ? { Range: request.headers.range } : {},
      signal: controller.signal,
      redirect: "error",
    });
    if (upstream.status === 416) {
      const contentRange = upstream.headers.get("content-range");
      if (contentRange) response.setHeader("Content-Range", contentRange);
      await upstream.body?.cancel();
      response.writeHead(416).end();
      return;
    }
    if (!upstream.ok || !upstream.headers.get("content-type")?.startsWith("audio/mpeg") || !upstream.body) {
      await upstream.body?.cancel();
      response.writeHead(502).end();
      return;
    }

    for (const header of ["accept-ranges", "content-range", "content-length"]) {
      const value = upstream.headers.get(header);
      if (value) response.setHeader(header, value);
    }
    response.setHeader("Cache-Control", "private, max-age=300");
    response.writeHead(upstream.status, { "Content-Type": "audio/mpeg" });
    await pipeline(Readable.fromWeb(upstream.body), response);
  } catch {
    if (!response.destroyed && !response.headersSent) response.writeHead(502).end();
  } finally {
    clearTimeout(timeout);
    response.off("close", abort);
  }
}
