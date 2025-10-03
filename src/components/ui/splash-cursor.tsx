"use client"

import { useEffect, useState } from "react"

export function SplashCursor() {
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setPosition({ x: e.clientX, y: e.clientY })
      setIsVisible(true)
    }

    const handleMouseLeave = () => {
      setIsVisible(false)
    }

    document.addEventListener("mousemove", handleMouseMove)
    document.addEventListener("mouseleave", handleMouseLeave)

    return () => {
      document.removeEventListener("mousemove", handleMouseMove)
      document.removeEventListener("mouseleave", handleMouseLeave)
    }
  }, [])

  return (
    <div
      className={`pointer-events-none fixed z-50 h-6 w-6 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 opacity-50 transition-opacity duration-300 ${
        isVisible ? "opacity-50" : "opacity-0"
      }`}
      style={{
        left: position.x - 12,
        top: position.y - 12,
        transform: "translate(-50%, -50%)",
      }}
    />
  )
}