import { getImageProps } from "next/image";

// WebGL needs a URL, so reuse Next's image optimizer for its texture requests.
export function textureSource(src: string, width: number) {
  if (/\.svg(?:\?|$)/i.test(src)) return src;
  return getImageProps({ src, alt: "", width, height: width, quality: width <= 512 ? 60 : 75 }).props.src;
}
