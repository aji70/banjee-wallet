"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { PIN_MIN, PinPad } from "@/components/ui/pin-pad";
import { useUiStore } from "@/store/auth";

/** PIN confirmation sheet for money movement. */
export function PinModal() {
  const { pinModalOpen, submitPin, cancelPin } = useUiStore();
  const [pin, setPin] = useState("");

  const close = () => {
    setPin("");
    cancelPin();
  };

  const submit = (value: string) => {
    if (value.length < PIN_MIN) return;
    setPin("");
    submitPin(value);
  };

  return (
    <Modal
      open={pinModalOpen}
      onClose={close}
      title="Enter your PIN"
      description="Your BANJEE PIN."
    >
      <div className="pb-2 pt-3">
        <PinPad value={pin} onChange={setPin} onComplete={submit} />
        <Button
          size="lg"
          className="mt-5 w-full"
          disabled={pin.length < PIN_MIN}
          onClick={() => submit(pin)}
        >
          Confirm
        </Button>
      </div>
    </Modal>
  );
}
