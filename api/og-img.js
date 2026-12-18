// Vercel Serverless Function (CommonJS):
// Trung chuyển ảnh bìa Google Drive trả về HTTP 200 trực tiếp cho Zalo & Facebook.

module.exports = async (req, res) => {
  const proto = req.headers["x-forwarded-proto"] || "https";
  const host = req.headers["x-forwarded-host"] || req.headers.host;
  const origin = `${proto}://${host}`;
  const id = String((req.query && req.query.id) || "").trim();

  if (!/^[a-zA-Z0-9_-]{10,80}$/.test(id)) {
    return res.status(400).send("Invalid Drive ID");
  }

  try {
    const driveThumb = `https://drive.google.com/thumbnail?id=${encodeURIComponent(id)}&sz=w1200`;
    const imgRes = await fetch(driveThumb, {
      redirect: "follow",
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; LinkPreviewBot/1.0)"
      }
    });

    const contentType = imgRes.headers.get("content-type") || "image/jpeg";
    if (!imgRes.ok || !contentType.startsWith("image/")) {
      return res.redirect(302, `${origin}/meo-than-tai-avatar.jpg`);
    }

    const buf = Buffer.from(await imgRes.arrayBuffer());
    res.setHeader("Content-Type", contentType);
    res.setHeader("Cache-Control", "public, max-age=86400, s-maxage=86400");
    return res.status(200).send(buf);
  } catch (e) {
    return res.redirect(302, `${origin}/meo-than-tai-avatar.jpg`);
  }
};
