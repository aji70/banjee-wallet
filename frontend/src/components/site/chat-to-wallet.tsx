"use client";

import { useEffect, useRef, useState } from "react";
import { Bubble, ChatFrame, HomeScreenMock } from "@/components/site/product-mocks";
import { cn } from "@/lib/utils";

/**
 * A transfer confirmed in WhatsApp lands in the wallet — the one animation on
 * the product tour, and it carries meaning. Plays once when visible. Server-rendered at
 * the starting state; with reduced motion it shows the finished state at once.
 *
 *   0  request sent in chat; nothing has moved yet
 *   1  PIN entered; the transfer appears in the wallet as processing
 *   2  chat confirms; the transfer completes and the balance updates
 */
const STEP_DELAYS_MS = [900, 1300];

export function ChatToWallet() {
  const [step, setStep] = useState(0);
  // Observe the chat: on small screens it sits lowest, so the story plays when it can be seen.
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timers: ReturnType<typeof setTimeout>[] = [];

    const play = () => {
      if (reduce) {
        setStep(2);
        return;
      }
      let at = 0;
      STEP_DELAYS_MS.forEach((delay, i) => {
        at += delay;
        timers.push(setTimeout(() => setStep(i + 1), at));
      });
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          io.disconnect();
          play();
        }
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      timers.forEach(clearTimeout);
    };
  }, []);

  return (
    <div className="relative mx-auto w-full max-w-[22rem] pb-12 sm:max-w-[25rem] lg:flex lg:max-w-none lg:items-end lg:justify-end lg:gap-5 lg:pb-0">
      <div
        ref={ref}
        className="absolute bottom-0 left-0 z-10 w-[60%] sm:w-[56%] lg:static lg:order-1 lg:mb-14 lg:w-[14.75rem] lg:shrink-0"
      >
        <ChatFrame>
          <Bubble out time="9:40">
            send 10 usdc to chidi
          </Bubble>
          <Bubble time="9:40">
            Send <b>10 USDC</b> to <b>@chidi</b>? Enter your PIN to confirm.
          </Bubble>
          <Bubble
            out
            time="9:41"
            className={cn(step < 1 && "invisible", step >= 1 && "animate-pop-in")}
          >
            ••••
          </Bubble>
          <Bubble
            time="9:41"
            className={cn(step < 2 && "invisible", step >= 2 && "animate-pop-in")}
          >
            Sent. It&apos;s in your activity.
          </Bubble>
        </ChatFrame>
      </div>
      <HomeScreenMock
        trimOnSmall
        className="ml-auto w-[76%] lg:order-2 lg:ml-0 lg:w-[18.5rem] lg:shrink-0"
        usdc={step === 2 ? "810.00" : "820.00"}
        latest={step === 0 ? "none" : step === 1 ? "processing" : "completed"}
      />
      <p className="sr-only">
        A transfer confirmed in the BANJEE WhatsApp chat appears in the BANJEE wallet, next to Naira
        and USDC balances.
      </p>
    </div>
  );
}
