import { Plus } from "lucide-react";

/** Questions people ask before and after they start. Answers must stay true to the product. */
export const faqs: { q: string; a: string }[] = [
  {
    q: "What is BANJEE?",
    a: "A way to hold Naira and USDC, send money and pay bills — airtime, data, TV subscriptions, electricity and betting top-ups — through a WhatsApp chat, or in the BANJEE Wallets web app. Both use the same account.",
  },
  {
    q: "How does the wallet work?",
    a: "You have a Naira balance and a USDC wallet. The web app shows both, the details you need to add money, and every transaction, whether you made it here or in the chat.",
  },
  {
    q: "Can I hold Naira?",
    a: "Yes. You get your own account number. Money sent to it from any Nigerian bank is added to your Naira balance, and you can send it to any Nigerian bank account.",
  },
  {
    q: "Can I hold USDC?",
    a: "Yes, on the Stellar and Celo networks. The app shows your address and QR code for each network, and you can sell USDC for Naira at the rate shown before you confirm. Buying USDC is coming soon.",
  },
  {
    q: "How does WhatsApp work with BANJEE?",
    a: "It's the same account. Send, sell and pay bills in the chat or in the web app — both confirm with your PIN, and everything shows in Activity either way.",
  },
  {
    q: "Can I pay bills?",
    a: "Yes. Buy airtime and data for MTN, Airtel, Glo and 9mobile, renew DStv, GOtv, StarTimes and Showmax, buy prepaid electricity tokens or pay postpaid bills, and fund betting wallets. Pay in the web app or in WhatsApp, from your USDC balance. We show the name on the meter, smartcard or betting account before you confirm.",
  },
  {
    q: "How do I get into my wallet?",
    a: "Log in at this site with the phone number and PIN you use with BANJEE. You can also add it to your phone's home screen so it opens like an app.",
  },
  {
    q: "What happens when a transaction is pending?",
    a: "It shows as processing in Activity until it completes. For a bank transfer, the money is held while the bank confirms; if the transfer fails, it's returned to your balance.",
  },
  {
    q: "Is BANJEE a bank?",
    a: "No. BANJEE is not a bank, and USDC balances aren't covered by deposit insurance. The Risk Disclosure explains what that means.",
  },
  {
    q: "How do I contact support?",
    a: "Chat with BANJEE support on WhatsApp or email us. Quote the reference from Activity if your question is about a transaction.",
  },
];

export function Faq() {
  return (
    <div className="divide-y divide-border border-y border-border">
      {faqs.map((item) => (
        <details key={item.q} className="faq group">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-6 py-4 text-body font-medium text-fg transition-colors hover:text-primary-soft-fg dark:hover:text-primary [&::-webkit-details-marker]:hidden">
            {item.q}
            <Plus
              className="size-4 shrink-0 text-fg-muted transition-transform duration-200 group-open:rotate-45"
              aria-hidden
            />
          </summary>
          <p className="max-w-2xl pb-5 pr-10 text-body text-fg-muted">{item.a}</p>
        </details>
      ))}
    </div>
  );
}
