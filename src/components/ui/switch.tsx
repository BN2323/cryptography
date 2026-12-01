"use client";

import * as Primitive from "@radix-ui/react-switch";
import type { ComponentProps } from "react";

export function Switch(props: ComponentProps<typeof Primitive.Root>) {
  return <Primitive.Root {...props} className="switch">
    <Primitive.Thumb className="switch-thumb" />
  </Primitive.Root>;
}
