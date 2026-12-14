import { AlertCircle, CheckCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

type Props = {
  subtotal: number;
  total: number;
  shippingCharge: number;
  discount: number;
  deliveryAvailable: boolean;
  couponCode: string;
  appliedCoupon: string;
  couponError: string;
  validatingCoupon: boolean;
  onCouponChange: (value: string) => void;
  onApplyCoupon: () => void;
  onRemoveCoupon: () => void;
};

export function CheckoutTotals({ subtotal, total, shippingCharge, discount, deliveryAvailable, couponCode, appliedCoupon, couponError, validatingCoupon, onCouponChange, onApplyCoupon, onRemoveCoupon }: Props) {
  const applied = discount > 0 && Boolean(appliedCoupon);
  return <div className="p-5 sm:p-8 space-y-4 border-b border-orange-100" aria-live="polite">
    <div className="flex justify-between text-sm font-bold text-gray-500"><span>Subtotal</span><span className="text-gray-900">৳{subtotal}</span></div>
    <div className="flex justify-between text-sm font-bold text-gray-500"><span>Shipping</span><span className="text-gray-900">{deliveryAvailable ? `৳${shippingCharge}` : "Unavailable"}</span></div>
    <div>
      <form className="flex gap-2" onSubmit={(event) => { event.preventDefault(); if (!applied && !validatingCoupon) onApplyCoupon(); }}>
        <label htmlFor="coupon-code" className="sr-only">Coupon code</label>
        <input
          id="coupon-code"
          value={couponCode}
          onChange={(event) => onCouponChange(event.target.value.toUpperCase())}
          placeholder="Coupon code"
          readOnly={applied}
          aria-invalid={Boolean(couponError)}
          className={`min-w-0 flex-1 rounded-xl border px-3 py-2 text-base sm:text-sm uppercase outline-none transition-[border-color] ${couponError ? "border-red-300 focus-visible:border-red-500" : "border-orange-100 focus-visible:border-[#B5451B]"} ${applied ? "bg-green-50/50 text-green-800" : ""}`}
        />
        {applied
          ? <Button type="button" variant="outline" onClick={onRemoveCoupon}>Remove</Button>
          : <Button type="submit" variant="outline" disabled={validatingCoupon || !couponCode.trim()}>{validatingCoupon ? <Loader2 className="w-4 h-4 animate-spin" aria-label="Checking coupon" /> : "Apply"}</Button>}
      </form>
      {applied && <p className="mt-2 px-1 text-xs font-bold text-green-700 flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 shrink-0" />{appliedCoupon} applied. You save ৳{discount}</p>}
      {couponError && <p role="alert" className="mt-2 px-1 text-xs font-bold text-red-600 flex items-center gap-1.5"><AlertCircle className="w-3.5 h-3.5 shrink-0" />{couponError}</p>}
    </div>
    {discount > 0 && <div className="flex justify-between text-sm font-bold text-green-600"><span>Discount</span><span>-৳{discount}</span></div>}
    {!deliveryAvailable && <p role="alert" className="text-xs text-red-600">Delivery is not available in this district.</p>}
    <div className="flex justify-between items-baseline border-t border-orange-100 pt-4"><span className="text-sm font-black text-gray-900">Total</span><span className="text-2xl font-black text-[#B5451B]">৳{total}</span></div>
  </div>;
}
