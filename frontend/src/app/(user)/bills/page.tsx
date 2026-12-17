import type { Metadata } from "next";
import { BillsClient } from "./bills-client";
import { DEFAULT_BILL_SERVICE, isBillServiceId } from "@/lib/bill-services";

export const metadata: Metadata = { title: "Pay bills" };

export default async function BillsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { service } = await searchParams;
  return <BillsClient initialService={isBillServiceId(service) ? service : DEFAULT_BILL_SERVICE} />;
}
