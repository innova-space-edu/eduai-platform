import { redirect } from "next/navigation"

// Retired EDUAI entry point; old bookmarks return to the dashboard.
export default function GestionDocenteEntry() {
  redirect("/dashboard")
}
