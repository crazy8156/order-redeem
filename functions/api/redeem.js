export async function onRequest(context) {
  const { request } = context;

  // 只允許 POST
  if (request.method !== "POST") {
    return new Response("Method Not Allowed", { status: 405 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ message: "請用 JSON 送出" }, 400);
  }

  const orderNo = String(body?.orderNo || "").trim();
  if (!orderNo) return json({ message: "缺少訂單編號" }, 400);

  const agisoUrl = "https://aldsshopee.agiso.com/api/AldsTiqu/TiquByTid";

  // 你還沒貼 Payload，我先容錯嘗試欄位名
  const payloadCandidates = [
    { tid: orderNo },
    { Tid: orderNo },
    { orderNo: orderNo },
    { order_id: orderNo },
  ];

  let lastText = "";
  let lastStatus = 0;

  for (const payload of payloadCandidates) {
    const r = await fetch(agisoUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    lastStatus = r.status;
    lastText = await r.text();

    if (r.ok) {
      // 原樣回傳（Agiso 多半是 JSON）
      return new Response(lastText, {
        status: 200,
        headers: { "Content-Type": "application/json; charset=utf-8" },
      });
    }
  }

  return json(
    {
      message: "Agiso 呼叫失敗：請確認 TiquByTid 的 Payload 欄位名",
      httpStatus: lastStatus,
      detail: lastText,
    },
    502
  );
}

function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}
