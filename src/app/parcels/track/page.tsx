"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/landing/navbar";
import { Footer } from "@/components/landing/footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Package, Search, ArrowRight } from "lucide-react";

export default function TrackParcelLandingPage() {
  const router = useRouter();
  const [code, setCode] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (code.trim()) {
      router.push(`/parcels/track/${code.trim().toUpperCase()}`);
    }
  };

  return (
    <>
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-20">
        <div className="max-w-lg w-full space-y-8 text-center">
          <div className="space-y-3">
            <div className="w-16 h-16 rounded-2xl bg-orange-500/10 flex items-center justify-center mx-auto">
              <Package className="w-8 h-8 text-orange-500" />
            </div>
            <h1 className="text-3xl font-extrabold">Track Your Parcel</h1>
            <p className="text-muted-foreground">
              Enter your tracking code to see your parcel&apos;s current status and location.
            </p>
          </div>

          <Card className="p-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  placeholder="Enter tracking code (e.g. PKG-C4D8E1)"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  className="pl-12 h-13 text-lg font-mono tracking-wider text-center"
                  maxLength={12}
                  autoFocus
                />
              </div>
              <Button
                type="submit"
                size="lg"
                className="w-full h-12 font-semibold cursor-pointer gap-2 bg-orange-500 hover:bg-orange-600"
                disabled={!code.trim()}
              >
                Track Parcel
                <ArrowRight className="w-4 h-4" />
              </Button>
            </form>
          </Card>

          <p className="text-xs text-muted-foreground">
            The tracking code is provided when you send a parcel via MoveNG. It usually starts with &quot;PKG-&quot;.
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
