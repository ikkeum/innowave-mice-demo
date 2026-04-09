"use client"

import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox"

import { cn } from "@/lib/utils"
import { CheckIcon } from "lucide-react"

function Checkbox({ className, ...props }: CheckboxPrimitive.Root.Props) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "peer relative flex size-[18px] shrink-0 items-center justify-center rounded-[5px] border-2 border-slate-300 bg-white transition-all outline-none after:absolute after:-inset-x-3 after:-inset-y-2",
        "hover:border-[#0B2147]/60",
        "focus-visible:border-[#0B2147] focus-visible:ring-2 focus-visible:ring-[#0B2147]/20",
        "data-checked:border-[#0B2147] data-checked:bg-[#0B2147] data-checked:text-white",
        "disabled:cursor-not-allowed disabled:opacity-50",
        "aria-invalid:border-red-400",
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="grid place-content-center text-current transition-none [&>svg]:size-3.5"
      >
        <CheckIcon
        />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}

export { Checkbox }
