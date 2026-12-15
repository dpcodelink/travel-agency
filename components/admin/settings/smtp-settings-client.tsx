"use client";

import { useEffect, useState } from "react";
import * as z from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Mail, ChevronDown } from "lucide-react";
import {
  useSmtpCredentialsQuery,
  useSmtpMutations,
} from "@/hooks/useTravelQueries";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

const smtpSchema = z.object({
  host: z.string().min(1, "SMTP Host is required"),
  port: z.coerce
    .number()
    .int("Port must be a whole number")
    .min(1, "Port is required")
    .max(65535, "Port must be between 1 and 65535"),
  secure: z.boolean(),
  user: z.string().min(1, "Username is required"),
  pass: z.string().min(1, "Password is required"),
});

type SmtpFormValues = z.infer<typeof smtpSchema>;

import type { SmtpCredentialsPayload } from "@/lib/travelApi";

export function SmtpSettingsClient({
  initialSmtp,
}: {
  initialSmtp?: SmtpCredentialsPayload | null;
}) {
  const { data: existing } = useSmtpCredentialsQuery(initialSmtp);
  const { save, test } = useSmtpMutations();

  const [isTestEmailDialogOpen, setIsTestEmailDialogOpen] = useState(false);
  const [testEmailInput, setTestEmailInput] = useState("");
  const [expandedGuide, setExpandedGuide] = useState<
    "gmail" | "outlook" | "custom" | null
  >(null);

  const toggleGuide = (guide: "gmail" | "outlook" | "custom") => {
    setExpandedGuide(expandedGuide === guide ? null : guide);
  };

  const smtpForm = useForm({
    resolver: zodResolver(smtpSchema),
    defaultValues: {
      host: "",
      port: 587,
      secure: false,
      user: "",
      pass: "",
    },
  });

  useEffect(() => {
    if (existing && !smtpForm.formState.isDirty) {
      smtpForm.reset({
        host: existing.host || "",
        port: Number(existing.port) || 587,
        secure: existing.secure === true,
        user: existing.user || "",
        pass: existing.pass || "",
      });
    }
  }, [existing, smtpForm]);

  const handleOpenTestDialog = async () => {
    const valid = await smtpForm.trigger();
    if (!valid) return;
    setTestEmailInput("");
    setIsTestEmailDialogOpen(true);
  };

  const handleTestConnection = async () => {
    setIsTestEmailDialogOpen(false);
    try {
      await test.mutateAsync(testEmailInput.trim());
      toast.success("Test email dispatched.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to connect to SMTP server.",
      );
    }
  };

  const handleSaveSettings = async (data: SmtpFormValues) => {
    try {
      await save.mutateAsync({
        host: data.host.trim(),
        port: Number(data.port),
        secure: data.secure === true,
        user: data.user.trim(),
        pass: data.pass,
      });
      toast.success("SMTP settings saved.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to save SMTP settings.",
      );
    }
  };

  return (
    <div className="space-y-6">
      <Card className="p-4">
        <CardHeader className="flex flex-row items-start justify-between">
          <div>
            <CardTitle>Email SMTP Settings</CardTitle>
            <CardDescription>
              Configure custom SMTP settings to send emails from your website
              forms.
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <Form {...smtpForm}>
            <form
              id="smtp-form"
              onSubmit={smtpForm.handleSubmit(handleSaveSettings)}
              className="grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              <FormField
                control={smtpForm.control}
                name="host"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      SMTP Host <span className="text-destructive">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input placeholder="smtp.gmail.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={smtpForm.control}
                name="port"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      SMTP Port <span className="text-destructive">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="587"
                        {...field}
                        onChange={(e) =>
                          field.onChange(
                            e.target.value === ""
                              ? ""
                              : Number(e.target.value),
                          )
                        }
                        value={(field.value as number | string) ?? ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={smtpForm.control}
                name="user"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      SMTP Username <span className="text-destructive">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input placeholder="your-email@gmail.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={smtpForm.control}
                name="pass"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      SMTP Password <span className="text-destructive">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="••••••••" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={smtpForm.control}
                name="secure"
                render={({ field }) => (
                  <FormItem className="col-span-1 md:col-span-2 flex flex-row items-center space-x-3 space-y-0 pt-2">
                    <FormControl>
                      <input
                        type="checkbox"
                        className="h-4.5 w-4.5 rounded border-input bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
                        checked={field.value}
                        onChange={field.onChange}
                      />
                    </FormControl>
                    <FormLabel className="cursor-pointer text-sm font-medium leading-none">
                      Use Secure Connection (SSL/TLS)
                    </FormLabel>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </form>
          </Form>
        </CardContent>

        <CardFooter className="border-t bg-muted/20 px-6 py-4 flex justify-between gap-4">
          <Button
            variant="outline"
            onClick={handleOpenTestDialog}
            disabled={test.isPending || save.isPending}
            type="button"
          >
            {test.isPending ? "Testing..." : "Test Connection"}
          </Button>
          <Button
            type="submit"
            form="smtp-form"
            disabled={test.isPending || save.isPending}
          >
            {save.isPending ? "Saving..." : "Save Settings"}
          </Button>
        </CardFooter>
      </Card>

      <Card className="border-primary/20 bg-primary/5">
        <CardHeader>
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Mail className="w-4 h-4 text-primary" />
            How to get SMTP Credentials
          </CardTitle>
          <CardDescription>
            Select your email provider below to expand the step-by-step setup
            guides:
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="border border-border/50 rounded-lg overflow-hidden bg-card">
            <button
              type="button"
              onClick={() => toggleGuide("gmail")}
              className="w-full flex items-center justify-between p-3 text-xs font-semibold text-foreground hover:bg-muted/50 transition-colors text-left"
            >
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-red-500" />
                Option A: Gmail (Recommended)
              </span>
              <ChevronDown
                size={14}
                className={`text-muted-foreground transition-transform duration-200 ${expandedGuide === "gmail" ? "rotate-180" : ""}`}
              />
            </button>
            {expandedGuide === "gmail" && (
              <div className="p-3 border-t text-xs text-muted-foreground space-y-2 bg-muted/10">
                <ol className="list-decimal pl-4 space-y-1.5 leading-relaxed">
                  <li>
                    Enable <b>2-Step Verification</b> in your Google Account
                    security settings.
                  </li>
                  <li>
                    Go to Google Account Security, search for{" "}
                    <b>App Passwords</b>.
                  </li>
                  <li>
                    Create a new App Password (e.g. Select app: &quot;Other&quot;,
                    name it &quot;Travel Website&quot;).
                  </li>
                  <li>
                    Copy the generated <b>16-character password</b>.
                  </li>
                  <li>
                    Use Host: <b>smtp.gmail.com</b>, Port: <b>587</b>, Secure:{" "}
                    <b>unchecked</b> (TLS/STARTTLS), Username:{" "}
                    <b>your full Gmail address</b>, and Password:{" "}
                    <b>your 16-character app password</b>.
                  </li>
                </ol>
              </div>
            )}
          </div>

          <div className="border border-border/50 rounded-lg overflow-hidden bg-card">
            <button
              type="button"
              onClick={() => toggleGuide("outlook")}
              className="w-full flex items-center justify-between p-3 text-xs font-semibold text-foreground hover:bg-muted/50 transition-colors text-left"
            >
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-blue-500" />
                Option B: Outlook / Hotmail / Office365
              </span>
              <ChevronDown
                size={14}
                className={`text-muted-foreground transition-transform duration-200 ${expandedGuide === "outlook" ? "rotate-180" : ""}`}
              />
            </button>
            {expandedGuide === "outlook" && (
              <div className="p-3 border-t text-xs text-muted-foreground space-y-2 bg-muted/10">
                <ol className="list-decimal pl-4 space-y-1.5 leading-relaxed">
                  <li>
                    Enable 2-Step Verification and generate an{" "}
                    <b>App Password</b> from your Microsoft Security settings
                    page.
                  </li>
                  <li>
                    Use Host: <b>smtp.office365.com</b>, Port: <b>587</b>,
                    Secure: <b>unchecked</b>, Username:{" "}
                    <b>your full Outlook email</b>, and Password:{" "}
                    <b>your app password</b>.
                  </li>
                </ol>
              </div>
            )}
          </div>

          <div className="border border-border/50 rounded-lg overflow-hidden bg-card">
            <button
              type="button"
              onClick={() => toggleGuide("custom")}
              className="w-full flex items-center justify-between p-3 text-xs font-semibold text-foreground hover:bg-muted/50 transition-colors text-left"
            >
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-500" />
                Option C: Custom Domain / Professional Email
              </span>
              <ChevronDown
                size={14}
                className={`text-muted-foreground transition-transform duration-200 ${expandedGuide === "custom" ? "rotate-180" : ""}`}
              />
            </button>
            {expandedGuide === "custom" && (
              <div className="p-3 border-t text-xs text-muted-foreground space-y-2 bg-muted/10">
                <ol className="list-decimal pl-4 space-y-1.5 leading-relaxed">
                  <li>
                    Log in to your email hosting control panel and locate{" "}
                    <b>Mail / SMTP settings</b>.
                  </li>
                  <li>
                    Copy the outgoing SMTP host address, username, and password.
                  </li>
                  <li>
                    Typically uses Port: <b>465</b> with Secure:{" "}
                    <b>checked</b> (SSL/TLS), or Port: <b>587</b> with Secure:{" "}
                    <b>unchecked</b> (STARTTLS).
                  </li>
                </ol>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Dialog
        open={isTestEmailDialogOpen}
        onOpenChange={setIsTestEmailDialogOpen}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Send Test Email</DialogTitle>
            <DialogDescription>
              Enter an email address to receive the test message. Leave blank to
              send it to the site owner&apos;s email address.
            </DialogDescription>
          </DialogHeader>
          <div className="pb-1">
            <Input
              placeholder="e.g. test@example.com"
              value={testEmailInput}
              onChange={(e) => setTestEmailInput(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsTestEmailDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button onClick={handleTestConnection} disabled={test.isPending}>
              {test.isPending ? "Testing..." : "Send Test Email"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
