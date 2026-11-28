"use client";

import { Clone, useGLTF } from "@react-three/drei";

/** For future GLBs produced by optimize:media; decoder files stay local. */
export function DracoModel({ src }: { src: string }) {
  const { scene } = useGLTF(src, "/draco/");
  return <Clone object={scene} />;
}
