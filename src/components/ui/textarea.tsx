import * as React from "react"
import { cn } from "cn"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-16 w-full rounded-none border border-[#E5E0D8] bg-transparent px-3 py-2 text-sm text-[#141414] transition-colors outline-none placeholder:text-[#141414]/35 focus-visible:border-[#A68A64] focus-visible:ring-1 focus-visible:ring-[#A68A64]/30 disabled:cursor-not-allowed disabled:bg-[#F8F6F2] disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-1 aria-invalid:ring-destructive/20",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
