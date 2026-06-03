import { handleWolMeetingsRequest } from "../../server/wolMeetings.mjs";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.status(405).json({ error: "Método não permitido" });
    return;
  }

  const url = req.url ?? `/api/wol/meetings?${new URLSearchParams(req.query).toString()}`;
  const result = await handleWolMeetingsRequest(url);

  if (result.headers) {
    for (const [k, v] of Object.entries(result.headers)) res.setHeader(k, v);
  }
  res.status(result.status).json(result.body);
}
