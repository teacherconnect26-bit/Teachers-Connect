export function cloudinarySrc(url: string, quality: "auto" | "100" = "auto") {
  if (!url || !url.includes("/image/upload/")) return url;
  return url.replace("/image/upload/", `/image/upload/f_auto,q_${quality}/`);
}
