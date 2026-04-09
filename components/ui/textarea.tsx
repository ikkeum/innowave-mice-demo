import * as React from "react"

import { cn } from "@/lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-16 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-[#0B2147] transition-all outline-none placeholder:text-slate-400",
        "hover:border-slate-400",
        "focus-visible:border-[#0B2147] focus-visible:ring-2 focus-visible:ring-[#0B2147]/15",
        "disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-60",
        "aria-invalid:border-red-400 aria-invalid:ring-red-200",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
