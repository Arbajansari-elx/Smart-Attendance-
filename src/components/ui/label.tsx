import * as React from "react"
import { cn } from "@/lib/utils"

const Label = React.forwardRef<HTMLLabelElement, React.LabelHTMLAttributes<HTMLLabelElement>>(
  ({ className, ...props }, ref) => (
    <label
      ref={ref}
      className={cn(
        "text-[10px] font-bold text-slate-400 uppercase block mb-1",
        className
      )}
      {...props}
    />
  )
)
Label.displayName = "Label"

export { Label }
