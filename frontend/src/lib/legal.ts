import { COMPANY_LEGAL_NAME, SUPPORT_EMAIL } from "@/lib/constants";
import type { LegalSlug } from "@/lib/site";

/*
 * Legal documents as structured content.
 *
 * These are drafts written against how BANJEE actually works today. They must be
 * reviewed by qualified counsel before publication. Anything that only counsel or
 * the company can confirm is written as {{…}} and rendered as a visible placeholder.
 * Set LEGAL_REVIEW_PENDING to false once counsel has approved the final text.
 */
export const LEGAL_REVIEW_PENDING = true;
export const LEGAL_LAST_UPDATED = "16 September 2026";

export type LegalBlock = { type: "p"; text: string } | { type: "ul"; items: string[] };

export type LegalSection = { id: string; title: string; blocks: LegalBlock[] };

export type LegalDoc = {
  slug: LegalSlug;
  title: string;
  description: string;
  intro: string;
  sections: LegalSection[];
};

const p = (text: string): LegalBlock => ({ type: "p", text });
const ul = (...items: string[]): LegalBlock => ({ type: "ul", items });

const CONTACT = `Email ${SUPPORT_EMAIL}, or message BANJEE support on WhatsApp.`;

const privacy: LegalDoc = {
  slug: "privacy",
  title: "Privacy Policy",
  description: "How BANJEE collects, uses and protects information.",
  intro: `This policy explains what information ${COMPANY_LEGAL_NAME} ("BANJEE", "we", "us") collects when you use BANJEE in WhatsApp or the BANJEE Wallets web app, why we collect it, who we share it with and the choices you have.`,
  sections: [
    {
      id: "introduction",
      title: "Introduction",
      blocks: [
        p(
          "BANJEE lets you hold Naira and USDC, send money, buy and sell USDC, and pay bills such as airtime, data, TV subscriptions, electricity and betting top-ups. You can use it through a WhatsApp chat and through the BANJEE Wallets web app. Both use the same account, and this policy covers both.",
        ),
        p(
          `${COMPANY_LEGAL_NAME} is responsible for your information. Our registered address is {{registered address}}.`,
        ),
      ],
    },
    {
      id: "information-we-collect",
      title: "Information we collect",
      blocks: [
        p(
          "We collect information you give us, information created when you use BANJEE, and limited technical information from your device. We only collect what we need to run the service, keep accounts secure and meet our legal obligations.",
        ),
      ],
    },
    {
      id: "information-you-provide",
      title: "Information you provide",
      blocks: [
        ul(
          "Account details: your phone number, full name, username and, if you add it, your email address.",
          "Your PIN. We never store the PIN itself — only a one-way hash that can check a PIN but can't be turned back into it.",
          "Bank details: account numbers, bank names and account names you save or send money to.",
          "Recipients: BANJEE usernames, phone numbers and wallet addresses you send USDC to, phone numbers you buy airtime or data for, and meter, smartcard and betting account numbers you pay bills for.",
          "Messages you send to BANJEE on WhatsApp, including instructions such as amounts and recipients.",
          "Identity information, if verification is required for your account or a feature: for example your BVN or NIN, date of birth and address. BVN and NIN are stored encrypted.",
          "Anything you tell our support team.",
        ),
      ],
    },
    {
      id: "transaction-information",
      title: "Transaction information",
      blocks: [
        ul(
          "Balances and a record of every credit and debit on your Naira balance.",
          "Bank transfers, including amount, recipient, status and references from our payment providers.",
          "USDC purchases, sales and transfers, including the rate and any fee applied.",
          "Bill payments — airtime, data, TV, electricity and betting — including the provider, the phone, meter, smartcard or account number, the name the provider holds for it, any token issued, and the amount.",
          "Your USDC wallet addresses and blockchain transactions linked to them.",
        ),
        p(
          "Transactions on the Stellar and Celo networks are recorded on public blockchains. Anyone can see a public transaction and the addresses involved, and we can't remove or change that record.",
        ),
      ],
    },
    {
      id: "device-information",
      title: "Device and technical information",
      blocks: [
        ul(
          "Your IP address and browser or device type when you log in, stored with your session so you can see and end sessions.",
          "A device identifier or name, if your device sends one.",
          "Records of logins, failed PIN attempts and security events.",
          "Service logs that help us find and fix errors.",
        ),
      ],
    },
    {
      id: "how-we-use-information",
      title: "How we use information",
      blocks: [
        ul(
          "To create and run your account, and to log you in.",
          "To carry out the transactions you ask for, including checking the account name before a bank transfer.",
          "To understand the messages you send in WhatsApp. We use automated processing, including an AI language model provided by a third party, to work out what you're asking BANJEE to do. You always confirm a transaction before it happens.",
          "To protect accounts — for example, locking an account after repeated wrong PINs, ending sessions and investigating suspicious activity.",
          "To verify identity where required.",
          "To send you receipts, status updates and service messages.",
          "To answer support requests and resolve disputes.",
          "To meet legal, regulatory, tax and reporting obligations.",
          "To keep BANJEE working reliably and improve it.",
        ),
        p("Our legal bases for this processing are {{lawful bases — to be confirmed by counsel}}."),
      ],
    },
    {
      id: "how-we-share-information",
      title: "How we share information",
      blocks: [
        p(
          "We don't sell your information. We share it only where it's needed to run BANJEE or where the law requires it:",
        ),
        ul(
          "With service providers who help us deliver BANJEE (see the next section).",
          "With the people you pay. A bank transfer's note, and details shown by the recipient's bank, can be seen by the recipient.",
          "With public blockchain networks, when you send or receive USDC.",
          "With regulators, law enforcement or courts, when we're legally required to.",
          "With a buyer or successor, if BANJEE's business is sold or restructured, under the same protections as this policy.",
        ),
      ],
    },
    {
      id: "service-providers",
      title: "Service providers",
      blocks: [
        p(
          "We work with providers in these categories and share only the information each one needs to provide its service. Some, such as WhatsApp, also process information under their own terms and privacy policies.",
        ),
        ul(
          "Messaging: WhatsApp, operated by Meta, to deliver messages between you and BANJEE.",
          "Payments: payment processors and partner banks that issue funding accounts, verify account names and send bank transfers.",
          "Bills: providers that deliver airtime, data, TV subscriptions, electricity tokens and betting top-ups, and confirm the name on a meter, smartcard or betting account.",
          "Identity verification: providers that check identity numbers where verification is required.",
          "AI language processing: a provider that helps interpret the text of messages you send to BANJEE.",
          "Blockchain infrastructure: services that connect BANJEE to the Stellar and Celo networks.",
          "Hosting and infrastructure: providers that host our servers, databases and the web app.",
        ),
        p(
          "A current list of named providers is available on request at {{provider list location or contact}}.",
        ),
      ],
    },
    {
      id: "data-retention",
      title: "Data retention",
      blocks: [
        p(
          "We keep your information while your account is open. After it closes, we keep transaction and identity records for as long as the law requires, and other information only as long as we need it to resolve disputes or protect against fraud.",
        ),
        p("Retention periods: {{retention periods by category — to be confirmed by counsel}}."),
      ],
    },
    {
      id: "data-security",
      title: "Data security",
      blocks: [
        ul(
          "PINs are stored as one-way hashes, and BVN and NIN are stored encrypted.",
          "Accounts lock temporarily after repeated wrong PINs.",
          "You can end every session from the web app, and changing your PIN ends all sessions.",
          "If a session token is used twice, we treat it as stolen and end that session.",
        ),
        p(
          "No system is completely secure. Keep your PIN private and tell us immediately if you think someone else has used your account.",
        ),
      ],
    },
    {
      id: "your-rights",
      title: "Your rights",
      blocks: [
        p(
          "Depending on the law that applies to you, including the Nigeria Data Protection Act 2023 where it applies, you may have the right to:",
        ),
        ul(
          "Ask for a copy of the information we hold about you.",
          "Ask us to correct information that's wrong.",
          "Ask us to delete information, where we're not required to keep it.",
          "Object to, or ask us to restrict, some processing.",
          "Receive your information in a portable format.",
          "Withdraw consent where we rely on it.",
          "Complain to the Nigeria Data Protection Commission or another relevant authority.",
        ),
        p(`To make a request: ${CONTACT} We may need to confirm your identity first.`),
      ],
    },
    {
      id: "cookies",
      title: "Cookies and similar technologies",
      blocks: [
        p(
          "The BANJEE Wallets web app doesn't use advertising or analytics cookies, and doesn't include third-party tracking.",
        ),
        p(
          "It uses your browser's local storage to keep you logged in, remember your light or dark theme, and remember whether you've chosen to hide balances. If you install the web app, a service worker stores the app's own files so it can open quickly and show an offline screen. It doesn't store your balances or transactions.",
        ),
        p(
          "You can clear this storage at any time in your browser settings. You'll need to log in again afterwards.",
        ),
      ],
    },
    {
      id: "international-transfers",
      title: "International data transfers",
      blocks: [
        p(
          "Some of our service providers process information outside Nigeria. When that happens, we use the safeguards required by law: {{transfer safeguards — to be confirmed by counsel}}.",
        ),
      ],
    },
    {
      id: "children",
      title: "Children's privacy",
      blocks: [
        p(
          "BANJEE is not for anyone under {{minimum age}}. We don't knowingly collect information from children. If you believe a child has an account, contact us and we'll close it.",
        ),
      ],
    },
    {
      id: "changes",
      title: "Changes to this policy",
      blocks: [
        p(
          "We'll update this policy when our practices change. The date at the top shows when it last changed. For significant changes, we'll tell you in the app or on WhatsApp before they take effect.",
        ),
      ],
    },
    {
      id: "contact",
      title: "Contact us",
      blocks: [
        p(
          `Questions about privacy? ${CONTACT} Our data protection contact is {{data protection officer or contact}}.`,
        ),
      ],
    },
  ],
};

const terms: LegalDoc = {
  slug: "terms",
  title: "Terms of Service",
  description: "The agreement between you and BANJEE when you use BANJEE Wallets.",
  intro: `These terms are an agreement between you and ${COMPANY_LEGAL_NAME} ("BANJEE", "we", "us"). They apply when you use BANJEE in WhatsApp or the BANJEE Wallets web app. Please read them with the Privacy Policy and Risk Disclosure.`,
  sections: [
    {
      id: "introduction",
      title: "Introduction",
      blocks: [
        p(
          "By creating an account or using BANJEE, you agree to these terms. If you don't agree, don't use BANJEE.",
        ),
        p(
          "BANJEE is not a bank. Your USDC balance is not a bank deposit and is not covered by deposit insurance.",
        ),
      ],
    },
    {
      id: "eligibility",
      title: "Eligibility",
      blocks: [
        ul(
          "You must be at least {{minimum age}} years old.",
          "You must use a mobile number that belongs to you and that you control.",
          "You must give us accurate information and keep it up to date.",
          "You may need to verify your identity to use some features or higher limits.",
          "You can't use BANJEE if the law, or a sanctions list that applies to us, prohibits it.",
        ),
      ],
    },
    {
      id: "your-account",
      title: "Your BANJEE account",
      blocks: [
        p(
          "Your account is linked to your phone number and protected by your PIN. The same account works in WhatsApp and in the web app.",
        ),
        ul(
          "Keep your PIN private. Never share it with anyone, including people who say they work for BANJEE.",
          "You're responsible for transactions confirmed with your PIN, unless you told us your account was compromised before they happened.",
          "Tell us straight away if your phone is lost or you think someone knows your PIN.",
          "You may have only one account unless we agree otherwise.",
        ),
      ],
    },
    {
      id: "wallets",
      title: "Wallets and supported assets",
      blocks: [
        ul(
          "Naira balance: a record of Naira we hold for you, which you can add to by bank transfer and send to bank accounts.",
          "USDC wallet: USDC held for you on the Stellar and Celo networks. BANJEE manages the wallet keys, so you don't need a seed phrase — and BANJEE will never ask you for one.",
          "On Celo, your balance may include other dollar stablecoins (USDT and cUSD), shown together as dollars.",
        ),
        p(
          "We only support the assets and networks shown in the app. Sending an unsupported asset, or using the wrong network, to your BANJEE address may result in permanent loss that we can't recover.",
        ),
      ],
    },
    {
      id: "transactions",
      title: "Transactions",
      blocks: [
        ul(
          "You confirm every transaction with your PIN. Check the recipient, amount and network before you confirm.",
          "Bank transfers can't be reversed once the bank accepts them. We show the account name first so you can check it.",
          "Blockchain transfers can't be reversed once they're confirmed on the network.",
          "Buy and sell rates are shown before you confirm and are held for a limited time. After that, a new rate applies.",
          "Transactions may be delayed or declined — for example, if a provider is unavailable, a limit applies, or we need to check for fraud.",
          "Money for a bank transfer is held while it's processed. If the transfer fails, the money is returned to your balance. If the outcome is unclear, it stays on hold while we confirm what happened.",
        ),
      ],
    },
    {
      id: "fees",
      title: "Fees",
      blocks: [
        p(
          "Any fee for a transaction is shown before you confirm it. Selling USDC may include a fixed fee, shown on the rates page and in the quote. Network fees for USDC transfers are shown in WhatsApp before you confirm.",
        ),
        p(
          "Current fees and limits: {{fee schedule location — to be confirmed}}. We'll give you notice before fees increase.",
        ),
      ],
    },
    {
      id: "third-party-services",
      title: "Bills and third-party services",
      blocks: [
        p(
          "Airtime, data, TV subscriptions, electricity, betting top-ups, bank transfers, identity checks and messaging rely on third parties, including mobile networks, TV providers, electricity distribution companies, betting platforms, payment providers, banks and WhatsApp. Their services have their own terms, and they may be delayed or unavailable. Bill payments to a wrong meter, smartcard or account number can't be reversed, so check the name we show before you confirm. If a bill payment fails after you've paid, we'll return the amount to your wallet.",
        ),
      ],
    },
    {
      id: "user-responsibilities",
      title: "Your responsibilities",
      blocks: [
        ul(
          "Use BANJEE only for lawful purposes and your own transactions.",
          "Keep your phone, WhatsApp account and PIN secure.",
          "Check transaction details before you confirm.",
          "Respond to reasonable requests for information, including identity checks.",
          "Report errors or suspicious activity promptly.",
        ),
      ],
    },
    {
      id: "prohibited-activities",
      title: "Prohibited activities",
      blocks: [
        p("You must not use BANJEE to:"),
        ul(
          "Launder money, finance terrorism or evade sanctions.",
          "Commit or receive the proceeds of fraud, scams or other crimes.",
          "Use someone else's account, identity or payment details.",
          "Interfere with, attack or reverse-engineer BANJEE's systems.",
          "Abuse, threaten or mislead our staff or other users.",
          "Operate on behalf of others without our written agreement.",
        ),
      ],
    },
    {
      id: "errors-and-disputes",
      title: "Transaction errors and disputes",
      blocks: [
        p(
          `If you think a transaction is wrong, contact us as soon as possible with its reference from Activity. ${CONTACT}`,
        ),
        p(
          "We'll investigate and tell you the outcome within {{complaint response time}}. If money was taken in error by BANJEE, we'll correct it. We can't reverse a transfer you confirmed to the wrong recipient, but we'll help where we reasonably can.",
        ),
        p(
          "If you're not satisfied with our response, you may escalate your complaint to {{escalation body — to be confirmed by counsel}}.",
        ),
      ],
    },
    {
      id: "service-availability",
      title: "Service availability",
      blocks: [
        p(
          "We work to keep BANJEE available, but it may sometimes be unavailable because of maintenance, outages at WhatsApp, banks, mobile networks or blockchain networks, or events outside our control. We may change or remove features, and we'll tell you about significant changes.",
        ),
      ],
    },
    {
      id: "suspension",
      title: "Account suspension and termination",
      blocks: [
        p(
          "You can ask us to close your account at any time. We'll help you withdraw your balance first.",
        ),
        p(
          "We may restrict, suspend or close your account if we reasonably believe it's needed to meet a legal obligation, protect you or others from fraud or harm, or respond to a breach of these terms. Where the law allows, we'll tell you why and how to get your money out.",
        ),
      ],
    },
    {
      id: "security",
      title: "Security",
      blocks: [
        p(
          "We protect accounts with PINs stored as one-way hashes, temporary lockouts after repeated wrong PINs, session controls and account-name checks before bank transfers. These measures work best when you keep your PIN and device secure.",
        ),
        p("BANJEE staff will never ask for your PIN or a seed phrase."),
      ],
    },
    {
      id: "intellectual-property",
      title: "Intellectual property",
      blocks: [
        p(
          "BANJEE's name, logo, software and content belong to BANJEE or its licensors. You may use the service for its intended purpose, but you may not copy, modify or distribute any part of it without permission.",
        ),
      ],
    },
    {
      id: "disclaimers",
      title: "Disclaimers",
      blocks: [
        p(
          "BANJEE doesn't give financial, investment, legal or tax advice. Rates and information in the app are for carrying out transactions, not recommendations. {{disclaimer wording — to be confirmed by counsel}}",
        ),
      ],
    },
    {
      id: "limitation-of-liability",
      title: "Limitation of liability",
      blocks: [p("{{limitation of liability — to be drafted by counsel}}")],
    },
    {
      id: "changes",
      title: "Changes to these terms",
      blocks: [
        p(
          "We may update these terms. The date at the top shows when they last changed. We'll give you notice of significant changes before they take effect. If you keep using BANJEE after that, you accept the updated terms.",
        ),
      ],
    },
    {
      id: "governing-law",
      title: "Governing law",
      blocks: [
        p(
          "These terms are governed by {{governing law and jurisdiction — to be confirmed by counsel}}.",
        ),
      ],
    },
    {
      id: "contact",
      title: "Contact",
      blocks: [p(`${COMPANY_LEGAL_NAME}, {{registered address}}. ${CONTACT}`)],
    },
  ],
};

const risk: LegalDoc = {
  slug: "risk",
  title: "Risk Disclosure",
  description: "The risks of holding and moving USDC with BANJEE.",
  intro:
    "Holding and moving digital dollars carries risks that are different from a bank account. Read this before you use BANJEE, and only hold what you're comfortable with.",
  sections: [
    {
      id: "not-a-bank",
      title: "BANJEE is not a bank",
      blocks: [
        p(
          "BANJEE is not a bank. Your USDC balance is not a bank deposit and is not protected by the Nigeria Deposit Insurance Corporation (NDIC) or any other deposit insurance scheme.",
        ),
        p("How your Naira balance is held: {{Naira safeguarding arrangement — to be confirmed}}."),
      ],
    },
    {
      id: "stablecoins",
      title: "USDC and other stablecoins",
      blocks: [
        p(
          "USDC is a digital dollar issued by a third party, not by BANJEE or a government. It's designed to stay worth one US dollar, but that isn't guaranteed. Its value could fall if the issuer fails, its reserves are affected or it's restricted by regulators.",
        ),
        p(
          "On Celo, BANJEE shows USDC, USDT and cUSD together as dollars. These are issued by different organisations and can be worth slightly different amounts.",
        ),
      ],
    },
    {
      id: "exchange-rates",
      title: "Exchange rates",
      blocks: [
        p(
          "The Naira value of USDC changes. Rates shown in the app are estimates until you confirm a quote, which is held for a limited time. The Naira value of your USDC can go down as well as up.",
        ),
      ],
    },
    {
      id: "blockchain",
      title: "Blockchain networks",
      blocks: [
        ul(
          "Blockchain transfers can't be reversed. If you send USDC to the wrong address, it may be lost permanently.",
          "Each address works only on its own network. Sending on a different network, or sending a different token, can mean permanent loss.",
          "Networks can be slow, congested or temporarily unavailable, and network fees can change.",
          "Blockchain transactions are public and can be viewed by anyone.",
        ),
      ],
    },
    {
      id: "custody",
      title: "Custody",
      blocks: [
        p(
          "BANJEE holds the keys to your USDC wallet so you can use it with just your phone number and PIN. This means you rely on BANJEE to keep those keys secure and to process your withdrawals. If BANJEE's systems were compromised, or BANJEE could not operate, you might not be able to access your USDC promptly.",
        ),
      ],
    },
    {
      id: "transfers",
      title: "Bank transfers",
      blocks: [
        p(
          "Bank transfers can't be reversed once accepted. BANJEE shows the account name before you confirm, but you're responsible for checking it. Transfers may occasionally be delayed by banks or payment providers.",
        ),
      ],
    },
    {
      id: "third-parties",
      title: "Third-party providers",
      blocks: [
        p(
          "BANJEE depends on WhatsApp, banks, payment providers, mobile networks and blockchain infrastructure. Outages or failures at any of them can delay or interrupt your transactions.",
        ),
      ],
    },
    {
      id: "regulation",
      title: "Regulation",
      blocks: [
        p(
          "Rules for digital assets in Nigeria and elsewhere are changing. New laws or regulatory decisions could limit what BANJEE can offer, or how and when you can buy, sell or withdraw USDC.",
        ),
        p(
          "BANJEE's regulatory status: {{licences or registrations — to be confirmed, or state that none are held}}.",
        ),
      ],
    },
    {
      id: "your-security",
      title: "Your own security",
      blocks: [
        p(
          "Anyone who has your phone and PIN may be able to move your money. Keep your PIN private, lock your phone, and tell BANJEE immediately if your phone is lost or you think someone knows your PIN. BANJEE will never ask for your PIN or a seed phrase.",
        ),
      ],
    },
    {
      id: "no-advice",
      title: "No financial advice",
      blocks: [
        p(
          "Nothing in BANJEE is financial, investment, legal or tax advice. If you're unsure whether holding USDC is right for you, get independent advice.",
        ),
      ],
    },
  ],
};

export const legalDocs: Record<LegalSlug, LegalDoc> = { privacy, terms, risk };
