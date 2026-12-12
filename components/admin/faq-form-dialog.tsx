"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";
import { useFaqAdminMutations } from "@/hooks/useTravelQueries";
import type { FaqItem } from "@/lib/travelApi";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

const faqSchema = z.object({
  question: z.string().trim().min(1, "Question is required"),
  answer: z.string().trim().min(1, "Answer is required"),
});

type FaqFormValues = z.infer<typeof faqSchema>;

export function FaqFormDialog({
  open,
  onOpenChange,
  faq,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  faq?: FaqItem | null;
}) {
  const isEditing = Boolean(faq?._id);
  const { create, update } = useFaqAdminMutations();

  const form = useForm<FaqFormValues>({
    resolver: zodResolver(faqSchema),
    defaultValues: { question: "", answer: "" },
  });

  useEffect(() => {
    if (open) {
      form.reset({
        question: faq?.question || "",
        answer: faq?.answer || "",
      });
    }
  }, [open, faq, form]);

  const onSubmit = async (values: FaqFormValues) => {
    try {
      if (isEditing && faq?._id) {
        await update.mutateAsync({
          id: faq._id,
          payload: { question: values.question, answer: values.answer },
        });
        toast.success("FAQ updated.");
      } else {
        await create.mutateAsync({
          question: values.question,
          answer: values.answer,
        });
        toast.success("FAQ created.");
      }
      onOpenChange(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Operation failed.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit FAQ" : "Add FAQ"}</DialogTitle>
          <DialogDescription>
            Write the frequently asked question and its answer.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            noValidate
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex flex-col gap-4"
          >
            <FormField
              control={form.control}
              name="question"
              render={({ field }) => (
                <FormItem>
                  <FormLabel isRequired>Question</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g. What is included in the package price?"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="answer"
              render={({ field }) => (
                <FormItem>
                  <FormLabel isRequired>Answer</FormLabel>
                  <FormControl>
                    <Textarea
                      rows={5}
                      placeholder="Write the answer shown to travelers..."
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={create.isPending || update.isPending}
              >
                {isEditing ? "Save Changes" : "Create FAQ"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
