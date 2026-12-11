import { FormEvent, useState } from "react";
import { LuCheck, LuCopy, LuShuffle, LuTicket, LuTrash2 } from "react-icons/lu";
import { resToast } from "../../../../Utils/features";
import { Card, PageHeader } from "../../../components/admin/ui";
import { Button } from "../../../components/ui/Button";
import { EmptyState, Skeleton } from "../../../components/ui/Feedback";
import { Field, Input } from "../../../components/ui/Form";
import { usePageTitle } from "../../../hooks";
import { formatPrice } from "../../../lib/utils";
import {
  useAllCouponsQuery,
  useDeleteCouponMutation,
  useNewCouponMutation,
} from "../../../redux/api/couponAPI";

// No 0/O or 1/I, so codes are easy to read out and type.
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const randomCode = (prefix: string, length = 8) => {
  const bytes = crypto.getRandomValues(new Uint32Array(Math.max(4, length - prefix.length)));
  return prefix + Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("");
};

const Coupon = () => {
  usePageTitle("Coupons");
  const { data, isLoading, isError } = useAllCouponsQuery();
  const [newCoupon, { isLoading: creating }] = useNewCouponMutation();
  const [deleteCoupon] = useDeleteCouponMutation();

  const [code, setCode] = useState("");
  const [amount, setAmount] = useState("");
  const [copied, setCopied] = useState<string | null>(null);

  const create = async (e: FormEvent) => {
    e.preventDefault();
    const res = await newCoupon({ coupon: code.trim().toUpperCase(), amount: Number(amount) });
    resToast(res, null, "");
    if ("data" in res) {
      setCode("");
      setAmount("");
    }
  };

  const copy = async (value: string) => {
    await navigator.clipboard.writeText(value);
    setCopied(value);
    setTimeout(() => setCopied((c) => (c === value ? null : c)), 1500);
  };

  const coupons = data?.coupons ?? [];

  return (
    <>
      <PageHeader title="Coupons" description="Discount codes shoppers can enter in their cart." />
      <div className="grid gap-6 lg:grid-cols-[360px_1fr] lg:items-start">
        <Card title="New coupon">
          <form onSubmit={create} className="space-y-4">
            <Field label="Code" htmlFor="code" hint="Letters and numbers. Shoppers type this at checkout.">
              <div className="flex gap-2">
                <Input
                  id="code"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))}
                  required
                  minLength={4}
                  maxLength={20}
                  placeholder="SAVE200"
                  className="font-mono uppercase"
                />
                <Button variant="outline" size="icon" onClick={() => setCode(randomCode(code.slice(0, 6)))} aria-label="Generate a random code" title="Generate">
                  <LuShuffle className="size-4" />
                </Button>
              </div>
            </Field>
            <Field label="Discount (₹)" htmlFor="amount" hint="A flat amount taken off the order total.">
              <Input id="amount" type="number" inputMode="numeric" min={1} step={1} value={amount} onChange={(e) => setAmount(e.target.value)} required />
            </Field>
            <Button type="submit" loading={creating} className="w-full">
              Create coupon
            </Button>
          </form>
        </Card>

        <Card title={`Active coupons${coupons.length ? ` (${coupons.length})` : ""}`}>
          {isLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-14" />)}
            </div>
          ) : isError ? (
            <p className="text-sm text-red-600">Couldn't load coupons.</p>
          ) : coupons.length === 0 ? (
            <EmptyState icon={<LuTicket />} title="No coupons yet" description="Create one to offer shoppers a discount." />
          ) : (
            <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {coupons.map((c) => (
                <li key={c._id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <span className="rounded-md border border-dashed border-brand-300 bg-brand-50 px-2.5 py-1 font-mono text-sm font-semibold text-brand-800 dark:border-brand-800 dark:bg-brand-950 dark:text-brand-200">
                    {c.code}
                  </span>
                  <span className="text-sm text-zinc-600 dark:text-zinc-400">{formatPrice(c.amount)} off</span>
                  <div className="ml-auto flex gap-1">
                    <Button variant="ghost" size="icon" className="size-8" onClick={() => copy(c.code)} aria-label={`Copy ${c.code}`}>
                      {copied === c.code ? <LuCheck className="size-4 text-emerald-600" /> : <LuCopy className="size-4" />}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-8 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950"
                      aria-label={`Delete ${c.code}`}
                      onClick={async () => {
                        if (window.confirm(`Delete coupon ${c.code}?`)) resToast(await deleteCoupon(c._id), null, "");
                      }}
                    >
                      <LuTrash2 className="size-4" />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
};

export default Coupon;
