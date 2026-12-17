import * as React from "react"

import { cn } from "@/lib/utils"

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        className={cn(
          "flex min-h-[80px] w-full rounded-lg border dark:border-[#3A2B22] border-[#C8B9A3] dark:bg-[#1F1711] bg-[#EFE6D2] px-3.5 py-2 text-sm dark:text-[#EFE6D2] text-[#1F1711] dark:placeholder:text-[#8E7A66] placeholder:text-[#7B6855] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0672B]/40 focus-visible:border-[#E0672B] disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-200",
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Textarea.displayName = "Textarea"

export { Textarea }
