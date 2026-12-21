// Vercel Serverless Function (CommonJS):
// Trung chuyển ảnh bìa Google Drive trả về HTTP 200 trực tiếp cho Zalo & Facebook.

module.exports = async (req, res) => {
  const origin = "https://huutuanshop.vercel.app";
  const id = String((req.query && req.query.id) || "").trim();

  if (!/^[a-zA-Z0-9_-]{10,80}$/.test(id)) {
    return res.status(400).send("Invalid Drive ID");
  }

  try {
    const driveThumb = `https://drive.google.com/thumbnail?id=${encodeURIComponent(id)}&sz=w1200`;
    const signal = AbortSignal.timeout(8000);
    let current = new URL(driveThumb), imgRes;
    for (let n=0; n<=4; n++) {
      if (current.protocol !== "https:" || !["drive.google.com","drive.usercontent.google.com","lh3.googleusercontent.com"].includes(current.hostname) || current.port || current.username || current.password) throw Error("Invalid image");
      imgRes = await fetch(current,{signal,redirect:"manual"});
      if (![301,302,303,307,308].includes(imgRes.status)) break;
      await imgRes.body?.cancel();
      if (n===4) throw Error("Too many redirects");
      current = new URL(imgRes.headers.get("location"),current);
    }

    const contentType = imgRes.headers.get("content-type") || "image/jpeg";
    if (!imgRes.ok || !["image/jpeg","image/png","image/webp"].includes(contentType.split(";")[0].trim())) {
      return res.redirect(302, `${origin}/meo-than-tai-avatar.jpg`);
    }

    const maximum = 3 * 1024 * 1024;
    if (!imgRes.body || Number(imgRes.headers.get("content-length")) > maximum) throw Error("Image too big");
    const reader=imgRes.body.getReader(), chunks=[]; let count=0;
    try {
      while (true) {
        const {done,value}=await reader.read();
        if(done) break;
        count+=value.byteLength;
        if(count>maximum) throw Error("Image too big");
        chunks.push(Buffer.from(value));
      }
    } finally { await reader.cancel().catch(()=>{}); }
    const buf=Buffer.concat(chunks,count);
    res.setHeader("Content-Type", contentType);
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "public, max-age=86400, s-maxage=86400");
    return res.status(200).send(buf);
  } catch (e) {
    return res.redirect(302, `${origin}/meo-than-tai-avatar.jpg`);
  }
};
