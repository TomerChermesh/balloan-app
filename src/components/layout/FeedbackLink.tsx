import type * as React from "react";
import { useState } from "react";
import { FeedbackDialog } from "./FeedbackDialog";

/** "פידבק" in the footer, styled like the footer's other links */
export const FeedbackLink: React.FC = () => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="cursor-pointer underline-offset-4 hover:text-foreground hover:underline focus-visible:rounded-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        פידבק
      </button>
      <FeedbackDialog open={open} onOpenChange={setOpen} />
    </>
  );
};
