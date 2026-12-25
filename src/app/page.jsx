"use client";
import { useEffect, useState } from "react";
import SignInScreen from "./pages/SignInScreen";
import { useRouter } from "next/navigation";
export default function Home() {
  const router = useRouter();
  const [signedOut, setSignedOut] = useState(false);

  // localStorage only exists in the browser, not while the page is built
  useEffect(() => {
    if (localStorage.getItem("username")) router.push("/Homepage");
    else setSignedOut(true);
  }, [router]);

  return signedOut ? <SignInScreen /> : null;
}
