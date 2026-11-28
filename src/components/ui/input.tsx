import * as React from "react"
import { cn } from "cn"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-11 w-full min-w-0 rounded-none border border-[#E5E0D8] bg-transparent px-3 py-2 text-sm text-[#141414] transition-colors outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-[#141414]/35 focus-visible:border-[#A68A64] focus-visible:ring-1 focus-visible:ring-[#A68A64]/30 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-[#F8F6F2] disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-1 aria-invalid:ring-destructive/20",
        className
      )}
      {...props}
    />
  )
}

export { Input }
