"use client"

import { usePathname } from "next/navigation"
import Link from "next/link"
import { Smartphone } from "lucide-react"
import LegalFooter from "@/components/legal/LegalFooter"

export default function DashboardLegalFooter() {
  const pathname = usePathname()
  if (pathname !== "/dashboard") return null

  return (
    <div className="border-t border-soft bg-app px-4">
      <div className="flex justify-center pt-3">
        <Link href="/descargar" className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline dark:text-blue-300">
          <Smartphone size={14} aria-hidden="true" /> Descargar EduAI para Android
        </Link>
      </div>
      <LegalFooter compact />
    </div>
  )
}
