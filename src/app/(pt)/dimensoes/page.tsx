import { redirect } from "next/navigation";

// The dimensions are the home now; old links land there
export default function Page() {
  redirect("/");
}
