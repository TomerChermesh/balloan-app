import type * as React from "react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FEEDBACK_URL } from "@/constants/support";

const MAX = 1000;

const ERRORS: Record<string, string> = {
  too_many: "נשלחו מספיק הערות מהמכשיר הזה היום. אפשר לנסות שוב מחר.",
  empty: "כתבו כמה מילים לפני השליחה.",
};

interface FeedbackDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** A short anonymous note to Tomer: no name, email or account details are sent. */
export const FeedbackDialog: React.FC<FeedbackDialogProps> = ({
  open,
  onOpenChange,
}) => {
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  const change = (next: boolean) => {
    if (status === "sending") return;
    onOpenChange(next);
    if (!next && status === "sent") {
      setMessage("");
      setStatus("idle");
    }
  };

  const send = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!message.trim()) {
      setError(ERRORS.empty);
      return;
    }
    setStatus("sending");
    setError(null);
    try {
      const res = await fetch(FEEDBACK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          app: "balloan",
          message,
          page: window.location.pathname,
          website,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "");
      setStatus("sent");
    } catch (e) {
      setStatus("idle");
      setError(
        ERRORS[(e as Error).message] ??
          "ההערה לא נשלחה. בדקו את החיבור ונסו שוב.",
      );
    }
  };

  return (
    <Dialog open={open} onOpenChange={change}>
      <DialogContent>
        {status === "sent" ? (
          <>
            <DialogHeader>
              <DialogTitle>תודה, ההערה התקבלה</DialogTitle>
              <DialogDescription>
                היא לא כוללת שם או מייל, ולכן לא תקבלו תשובה.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button onClick={() => change(false)}>סגירה</Button>
            </DialogFooter>
          </>
        ) : (
          <form
            onSubmit={(e) => void send(e)}
            noValidate
            className="grid gap-4"
          >
            <DialogHeader>
              <DialogTitle>שליחת פידבק</DialogTitle>
              <DialogDescription>
                משהו לא עובד, לא ברור או חסר? כמה מילים יעזרו. לא נשמרים שם,
                מייל או פרטי חשבון.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-2">
              <Label htmlFor="feedback-message">ההערה שלכם</Label>
              <Textarea
                id="feedback-message"
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value.slice(0, MAX));
                  setError(null);
                }}
                rows={4}
                aria-invalid={Boolean(error)}
                aria-describedby="feedback-hint"
                autoFocus
              />
              <p
                id="feedback-hint"
                aria-live="polite"
                className={
                  error
                    ? "text-sm text-destructive"
                    : "text-xs text-muted-foreground"
                }
              >
                {error ?? `${message.length}/${MAX}`}
              </p>
              {/* Hidden from people; bots fill it in */}
              <input
                aria-hidden
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                className="pointer-events-none absolute -start-[9999px] size-px opacity-0"
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => change(false)}
                disabled={status === "sending"}
              >
                ביטול
              </Button>
              <Button type="submit" disabled={status === "sending"}>
                {status === "sending" ? "שולחים…" : "שליחת ההערה"}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};
