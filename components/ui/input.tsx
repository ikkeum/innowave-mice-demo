import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"

import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "h-10 w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B2147] transition-all outline-none placeholder:text-slate-400",
        "hover:border-slate-400",
        "focus-visible:border-[#0B2147] focus-visible:ring-2 focus-visible:ring-[#0B2147]/15",
        "disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-60",
        "aria-invalid:border-red-400 aria-invalid:ring-red-200",
        "file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-[#0B2147]",
        className
      )}
      {...props}
    />
  )
}

export { Input }
