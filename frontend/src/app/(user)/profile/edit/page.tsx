"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Camera, Lock, Trash2 } from "lucide-react";
import type { z } from "zod";
import { PageHeader } from "@/components/ui/page-header";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar } from "@/components/user/avatar";
import { useProfile, useToken } from "@/hooks/use-api";
import { api } from "@/lib/api-client";
import { friendlyError } from "@/lib/errors";
import { formatTxDate } from "@/lib/format";
import { profileSchema } from "@/lib/validation";
import { useAuthStore } from "@/store/auth";
import type { Profile } from "@/types";

type ProfileForm = z.infer<typeof profileSchema>;

/** Longest side of the photo sent to the server; it re-encodes to 256px anyway. */
const UPLOAD_EDGE = 384;

/** Decodes, centre-crops and downsizes a photo in the browser, returning a JPEG data URL. */
async function prepareAvatar(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const side = Math.min(bitmap.width, bitmap.height);
  const edge = Math.min(UPLOAD_EDGE, side);
  const canvas = document.createElement("canvas");
  canvas.width = edge;
  canvas.height = edge;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");
  ctx.drawImage(
    bitmap,
    (bitmap.width - side) / 2,
    (bitmap.height - side) / 2,
    side,
    side,
    0,
    0,
    edge,
    edge,
  );
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.85);
}

export default function EditProfilePage() {
  const profile = useProfile();

  return (
    <div className="mx-auto max-w-xl">
      <PageHeader title="Edit profile" back="/profile" />
      {profile.isPending ? (
        <div className="space-y-4">
          <Skeleton className="mx-auto size-24 rounded-full" />
          <Skeleton className="h-12" />
          <Skeleton className="h-12" />
          <Skeleton className="h-12" />
        </div>
      ) : profile.isError || !profile.data ? (
        <Notice
          tone="error"
          title="We couldn't load your profile"
          action={
            <Button variant="secondary" size="sm" onClick={() => void profile.refetch()}>
              Try again
            </Button>
          }
        >
          {friendlyError(profile.error, "load")}
        </Notice>
      ) : (
        <>
          <AvatarEditor profile={profile.data} />
          <DetailsForm profile={profile.data} />
        </>
      )}
    </div>
  );
}

function useApplyProfile() {
  const queryClient = useQueryClient();
  const token = useToken();
  const updateUser = useAuthStore((s) => s.updateUser);
  return (next: Profile) => {
    queryClient.setQueryData(["profile", token], next);
    updateUser({
      fullName: next.fullName,
      username: next.username,
      email: next.email,
      avatarUrl: next.avatarUrl,
      kycTier: next.kycTier,
    });
  };
}

function AvatarEditor({ profile }: { profile: Profile }) {
  const token = useToken();
  const apply = useApplyProfile();
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState<"upload" | "remove" | null>(null);

  const onFile = async (file: File | undefined) => {
    if (!file || !token) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Choose a photo (JPG, PNG or HEIC).");
      return;
    }
    setBusy("upload");
    try {
      const dataUrl = await prepareAvatar(file);
      setPreview(dataUrl);
      apply(await api.setAvatar(token, dataUrl));
      toast.success("Profile photo updated");
    } catch (err) {
      toast.error(
        err instanceof Error && !("status" in err)
          ? "We couldn't read that photo. Try a different one."
          : friendlyError(err, "avatar"),
      );
    } finally {
      setPreview(null);
      setBusy(null);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const remove = async () => {
    if (!token) return;
    setBusy("remove");
    try {
      apply(await api.removeAvatar(token));
      toast.success("Profile photo removed");
    } catch (err) {
      toast.error(friendlyError(err, "avatar"));
    } finally {
      setBusy(null);
    }
  };

  const src = preview ?? profile.avatarUrl;

  return (
    <section aria-label="Profile photo" className="mb-8 flex flex-col items-center">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={busy !== null}
        className="group relative rounded-full focus-visible:outline-offset-4"
        aria-label={profile.avatarUrl ? "Change profile photo" : "Add profile photo"}
      >
        <Avatar
          src={src}
          name={profile.fullName ?? profile.username}
          className="size-24 text-display"
        />
        <span className="absolute bottom-0 right-0 flex size-9 items-center justify-center rounded-full border-2 border-bg bg-primary text-primary-fg transition-transform group-hover:scale-105">
          <Camera className="size-4" aria-hidden />
        </span>
        {busy === "upload" && (
          <span className="absolute inset-0 flex items-center justify-center rounded-full bg-overlay text-micro font-medium text-white">
            Uploading…
          </span>
        )}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => void onFile(e.target.files?.[0])}
      />
      <div className="mt-3 flex gap-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => inputRef.current?.click()}
          disabled={busy !== null}
        >
          {profile.avatarUrl ? "Change photo" : "Upload photo"}
        </Button>
        {profile.avatarUrl && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => void remove()}
            loading={busy === "remove"}
            disabled={busy !== null}
          >
            <Trash2 aria-hidden />
            Remove
          </Button>
        )}
      </div>
    </section>
  );
}

function DetailsForm({ profile }: { profile: Profile }) {
  const router = useRouter();
  const token = useToken();
  const apply = useApplyProfile();
  const [error, setError] = useState<string | null>(null);
  const form = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: profile.fullName ?? "",
      username: profile.username ?? "",
      email: profile.email ?? "",
    },
  });
  const { errors, isSubmitting, isDirty } = form.formState;
  const usernameLocked = Boolean(profile.usernameChangeAvailableAt);

  const onSubmit = form.handleSubmit(async (values) => {
    if (!token) return;
    setError(null);
    const body: { fullName?: string; username?: string; email?: string } = {};
    if (!profile.nameLocked && values.fullName.trim() !== (profile.fullName ?? "")) {
      body.fullName = values.fullName.trim();
    }
    if (!usernameLocked && values.username !== (profile.username ?? "")) {
      body.username = values.username;
    }
    if ((values.email ?? "") !== (profile.email ?? "")) body.email = values.email ?? "";

    if (!Object.keys(body).length) {
      router.push("/profile");
      return;
    }
    try {
      const next = await api.updateProfile(token, body);
      apply(next);
      form.reset({
        fullName: next.fullName ?? "",
        username: next.username ?? "",
        email: next.email ?? "",
      });
      toast.success("Profile saved");
      router.push("/profile");
    } catch (err) {
      setError(friendlyError(err, "profile"));
    }
  });

  const usernameField = form.register("username");

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <Input
        label="Full name"
        autoComplete="name"
        readOnly={profile.nameLocked}
        className={profile.nameLocked ? "text-fg-muted" : undefined}
        trailing={profile.nameLocked ? <Lock className="size-4" aria-hidden /> : undefined}
        hint={
          profile.nameLocked
            ? "Taken from your verified BVN. Contact support to change it."
            : "Use the name on your bank account. It'll be replaced by your BVN name when you verify."
        }
        error={errors.fullName?.message}
        {...form.register("fullName")}
      />
      <Input
        label="Username"
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        readOnly={usernameLocked}
        className={usernameLocked ? "text-fg-muted" : undefined}
        trailing={usernameLocked ? <Lock className="size-4" aria-hidden /> : undefined}
        hint={
          usernameLocked
            ? `You can change it again on ${formatTxDate(profile.usernameChangeAvailableAt!)}.`
            : "People send you USDC with @username. You can change it once every 30 days."
        }
        error={errors.username?.message}
        {...usernameField}
        onChange={(e) => {
          e.target.value = e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 32);
          return usernameField.onChange(e);
        }}
      />
      <Input
        label="Phone number"
        value={profile.phone ?? ""}
        readOnly
        className="text-fg-muted"
        hint="Your phone number is your account. Contact support to move it."
        trailing={<Lock className="size-4" aria-hidden />}
      />
      <Input
        label="Email (optional)"
        type="email"
        autoComplete="email"
        inputMode="email"
        error={errors.email?.message}
        {...form.register("email")}
      />
      {error && <Notice tone="error">{error}</Notice>}
      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
        <Button variant="secondary" size="lg" onClick={() => router.push("/profile")}>
          Cancel
        </Button>
        <Button type="submit" size="lg" loading={isSubmitting} disabled={!isDirty}>
          Save changes
        </Button>
      </div>
    </form>
  );
}
