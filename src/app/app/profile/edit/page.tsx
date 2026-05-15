"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuth } from "@/contexts/auth-context";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ArrowLeft, Camera, Loader2, CheckCircle2, User,
} from "lucide-react";

export default function EditProfilePage() {
  const router = useRouter();
  const { user, refreshUser } = useAuth();
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState({
    firstName: user?.profile.firstName || "",
    lastName: user?.profile.lastName || "",
  });

  const updateMutation = useMutation({
    mutationFn: () =>
      api.patch("/users/me", {
        profile: { firstName: form.firstName, lastName: form.lastName },
      }),
    onSuccess: () => {
      refreshUser();
      setSuccess("Profile updated successfully!");
      setTimeout(() => setSuccess(""), 3000);
    },
  });

  const update = (field: string, value: string) => setForm({ ...form, [field]: value });

  return (
    <div className="space-y-6 pb-20 lg:pb-8 max-w-2xl">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full cursor-pointer">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-xl font-bold">Edit Profile</h1>
          <p className="text-sm text-muted-foreground">Update your personal information</p>
        </div>
      </div>

      {success && (
        <div className="flex items-center gap-2 p-3 rounded-xl bg-primary/10 border border-primary/20 text-primary">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <p className="text-sm font-medium">{success}</p>
        </div>
      )}

      {/* Avatar */}
      <Card className="p-6 flex flex-col items-center gap-4">
        <div className="relative">
          <div className="w-24 h-24 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold text-3xl">
            {user?.profile.firstName.charAt(0)}{user?.profile.lastName.charAt(0)}
          </div>
          <button className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center cursor-pointer shadow-lg">
            <Camera className="w-4 h-4" />
          </button>
        </div>
        <p className="text-xs text-muted-foreground">Tap to change photo</p>
      </Card>

      {/* Form */}
      <Card className="p-5 space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label htmlFor="edit-first">First Name</Label>
            <Input
              id="edit-first"
              value={form.firstName}
              onChange={(e) => update("firstName", e.target.value)}
              className="h-11"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="edit-last">Last Name</Label>
            <Input
              id="edit-last"
              value={form.lastName}
              onChange={(e) => update("lastName", e.target.value)}
              className="h-11"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label>Email</Label>
          <Input value={user?.email || ""} disabled className="h-11 bg-muted" />
          <p className="text-[10px] text-muted-foreground">Email cannot be changed</p>
        </div>

        <div className="space-y-2">
          <Label>Phone</Label>
          <Input value={user?.phone || ""} disabled className="h-11 bg-muted" />
          <p className="text-[10px] text-muted-foreground">Phone cannot be changed</p>
        </div>
      </Card>

      <Button
        onClick={() => updateMutation.mutate()}
        size="lg"
        className="w-full h-12 font-semibold cursor-pointer"
        disabled={
          updateMutation.isPending ||
          !form.firstName.trim() ||
          !form.lastName.trim() ||
          (form.firstName === user?.profile.firstName && form.lastName === user?.profile.lastName)
        }
      >
        {updateMutation.isPending ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin mr-2" />
            Saving...
          </>
        ) : (
          "Save Changes"
        )}
      </Button>

      {updateMutation.isError && (
        <p className="text-sm text-destructive text-center">Failed to update. Please try again.</p>
      )}
    </div>
  );
}
