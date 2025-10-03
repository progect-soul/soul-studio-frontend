"use client"

import * as React from "react"

export function Toaster(): React.ReactElement {
  return (
    <div className="fixed bottom-0 right-0 z-50 w-full md:max-w-[420px] p-4">
      {/* Toast notifications will appear here */}
    </div>
  )
}