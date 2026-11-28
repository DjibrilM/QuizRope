"use client";

import { memo } from "react";
import { Streamdown } from "streamdown";
import { createMathPlugin } from "@streamdown/math";

const mathPlugin = createMathPlugin({
  singleDollarTextMath: true,
});

const STREAMDOWN_PLUGINS = {
  math: mathPlugin,
};

interface MathTextProps {
  children: string;
  className?: string;
}

export const MathText = memo(function MathText({
  children,
  className,
}: MathTextProps) {
  return (
    <Streamdown
      mode="static"
      controls={false}
      plugins={STREAMDOWN_PLUGINS}
      className={className}
    >
      {children}
    </Streamdown>
  );
});
