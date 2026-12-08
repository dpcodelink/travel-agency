"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  useSmtpCredentialsQuery,
  useSmtpMutations,
} from "@/hooks/useTravelQueries";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function AdminSettingsPage() {
  const { data: existing } = useSmtpCredentialsQuery();
  const { save, test } = useSmtpMutations();

  const [form, setForm] = useState({
    host: "",
    port: "587",
    user: "",
    pass: "",
    fromEmail: "",
    fromName: "Atlas & Tide",
  });
  const [testEmail, setTestEmail] = useState("");

  useEffect(() => {
    if (existing) {
      setForm((prev) => ({
        ...prev,
        host: existing.host || "",
        port: String(existing.port || 587),
        user: existing.user || "",
        fromEmail: existing.fromEmail || "",
        fromName: existing.fromName || "Atlas & Tide",
      }));
    }
  }, [existing]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await save.mutateAsync({ ...form, port: Number(form.port) });
      toast.success("SMTP settings saved.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save SMTP.");
    }
  };

  const handleTest = async () => {
    if (!testEmail) {
      toast.error("Enter a recipient email to test.");
      return;
    }
    try {
      await test.mutateAsync(testEmail);
      toast.success("Test email dispatched.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "SMTP test failed.");
    }
  };

  return (
    <div className="flex flex-col gap-6 max-w-2xl">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-zinc-100">
          SMTP Settings
        </h1>
        <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
          Configure outbound email delivery for enquiry alerts
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-xl border border-border bg-card p-6 grid grid-cols-1 sm:grid-cols-2 gap-4"
      >
        <div className="flex flex-col gap-1.5">
          <Label>SMTP Host</Label>
          <Input
            required
            placeholder="smtp.gmail.com"
            value={form.host}
            onChange={(e) => setForm({ ...form, host: e.target.value })}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>Port</Label>
          <Input
            required
            type="number"
            placeholder="587"
            value={form.port}
            onChange={(e) => setForm({ ...form, port: e.target.value })}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>SMTP Username</Label>
          <Input
            required
            value={form.user}
            onChange={(e) => setForm({ ...form, user: e.target.value })}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>SMTP Password</Label>
          <Input
            type="password"
            value={form.pass}
            onChange={(e) => setForm({ ...form, pass: e.target.value })}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>From Email</Label>
          <Input
            value={form.fromEmail}
            onChange={(e) => setForm({ ...form, fromEmail: e.target.value })}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>From Name</Label>
          <Input
            value={form.fromName}
            onChange={(e) => setForm({ ...form, fromName: e.target.value })}
          />
        </div>
        <div className="sm:col-span-2 flex justify-end pt-2">
          <Button type="submit" disabled={save.isPending}>
            {save.isPending ? "Saving..." : "Save Credentials"}
          </Button>
        </div>
      </form>

      <div className="rounded-xl border border-border bg-card p-6 flex flex-wrap items-center gap-3">
        <Input
          type="email"
          placeholder="Recipient email for SMTP test"
          value={testEmail}
          onChange={(e) => setTestEmail(e.target.value)}
          className="flex-1 min-w-[200px]"
        />
        <Button
          type="button"
          variant="outline"
          onClick={handleTest}
          disabled={test.isPending}
        >
          {test.isPending ? "Testing..." : "Send Test Email"}
        </Button>
      </div>
    </div>
  );
}
