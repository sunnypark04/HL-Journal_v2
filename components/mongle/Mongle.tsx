"use client";

import { useId, useMemo } from "react";
import { mascotSvg, type MascotOptions } from "@/lib/mongle-closet";
import { cn } from "@/lib/utils";

interface Props extends Omit<MascotOptions, "uid"> {
  /** 그림 너비(px) */
  width?: number;
  className?: string;
}

/** 몽글 캐릭터. SVG는 모두 우리 코드 안의 문자열이라 사용자 입력이 섞이지 않는다 */
export default function Mongle({ width = 142, className, accessories, newAccessory, skinId, face }: Props) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const key = accessories?.join(",") ?? "";
  const html = useMemo(
    () => mascotSvg({ accessories: key ? key.split(",") : [], newAccessory, skinId, face, uid }),
    [key, newAccessory, skinId, face, uid]
  );
  return (
    <div
      role="img"
      aria-label="Mongle"
      className={cn("shrink-0 [&>svg]:block [&>svg]:h-full [&>svg]:w-full [&>svg]:overflow-visible", className)}
      style={{ width, height: Math.round((width * 112) / 150) }}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
