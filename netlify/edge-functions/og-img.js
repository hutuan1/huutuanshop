// Netlify Edge Function: Proxy ảnh bìa Google Drive trả về HTTP 200 trực tiếp
// giúp Zalo & Facebook luôn hiện ảnh xem trước sắc nét không bị lỗi chuyển hướng.

export default async (request) => {
  const url = new URL(request.url);
  const id = (url.searchParams.get("id") || "").trim();

  // Chỉ chấp nhận định dạng Google Drive File ID hợp lệ
  if (!/^[a-zA-Z0-9_-]{10,80}$/.test(id)) {
    return new Response("Invalid Drive ID", { status: 400 });
  }

  try {
    const driveThumb = `https://drive.google.com/thumbnail?id=${encodeURIComponent(id)}&sz=w1200`;
    const imgRes = await fetch(driveThumb, {
      redirect: "follow",
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; LinkPreviewBot/1.0)"
      }
    });

    if (!imgRes.ok) {
      return Response.redirect(`${url.origin}/meo-than-tai-avatar.jpg`, 302);
    }

    const contentType = imgRes.headers.get("content-type") || "image/jpeg";
    if (!contentType.startsWith("image/")) {
      return Response.redirect(`${url.origin}/meo-than-tai-avatar.jpg`, 302);
    }

    return new Response(imgRes.body, {
      status: 200,
      headers: {
        "content-type": contentType,
        "cache-control": "public, max-age=86400, s-maxage=86400"
      }
    });
  } catch (e) {
    return Response.redirect(`${url.origin}/meo-than-tai-avatar.jpg`, 302);
  }
};
