import { redirect } from "next/navigation"

// The private-beta access code and demo-request pages are retired; old links land on sign-up.
export default function Retired() {
  redirect("/register")
}
