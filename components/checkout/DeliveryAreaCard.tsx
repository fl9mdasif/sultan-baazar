import { AlertCircle, CheckCircle, MapPin } from "lucide-react";
import { BANGLADESH_DISTRICTS } from "@/lib/bangladeshDistricts";

type Props = {
  district: string;
  onChange: (district: string) => void;
  error?: string;
  deliveryAvailable: boolean;
  shippingCharge: number;
};

export function DeliveryAreaCard({ district, onChange, error, deliveryAvailable, shippingCharge }: Props) {
  const hasError = Boolean(error);
  return (
    <section
      className="bg-white rounded-2xl sm:rounded-[2.5rem] p-4 sm:p-6 border border-orange-100 shadow-sm"
      aria-labelledby="delivery-area-heading"
    >
      <h3 id="delivery-area-heading" className="text-lg sm:text-xl font-black text-gray-900 flex items-center gap-2 sm:gap-3 mb-4 tracking-tight">
        <span className="w-8 h-8 sm:w-10 sm:h-10 bg-[#B5451B] rounded-xl sm:rounded-2xl flex items-center justify-center text-white shadow-lg shadow-[#B5451B]/20">
          <MapPin className="w-4 h-4 sm:w-5 sm:h-5" />
        </span>
        Select delivery area
      </h3>

      {/* <label htmlFor="delivery-district" className={`text-[10px] font-bold block px-1 mb-1.5 ${hasError ? "text-red-500" : "text-gray-400"}`}>
        District *
      </label> */}
      <select
        id="delivery-district"
        value={district}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={hasError}
        aria-describedby="delivery-area-hint"
        className={`w-full min-h-12 rounded-xl border bg-white px-4 py-3 text-base sm:text-sm font-semibold outline-none shadow-sm transition-[border-color] ${
          hasError ? "border-red-300 focus-visible:border-red-500" : "border-orange-100 focus-visible:border-[#B5451B]"
        }`}
      >
        <option value="">Select district</option>
        {BANGLADESH_DISTRICTS.map((d) => (
          <option key={d} value={d}>{d}</option>
        ))}
      </select>

      <p id="delivery-area-hint" className="mt-2.5 px-1 text-xs font-medium flex items-center gap-1.5" aria-live="polite">
        {hasError ? (
          <span className="text-red-500 font-bold flex items-center gap-1.5"><AlertCircle className="w-3.5 h-3.5 shrink-0" />{error}</span>
        ) : !district ? (
          <span className="text-gray-500">Choose your district to see the delivery charge.</span>
        ) : deliveryAvailable ? (
          <span className="text-green-700 font-bold flex items-center gap-1.5">
            <CheckCircle className="w-3.5 h-3.5 shrink-0" />
            {shippingCharge > 0 ? `Delivery to ${district}: ৳${shippingCharge}` : `Free delivery to ${district}`}
          </span>
        ) : (
          <span className="text-red-600 font-bold flex items-center gap-1.5"><AlertCircle className="w-3.5 h-3.5 shrink-0" />Delivery is not available in this district.</span>
        )}
      </p>
    </section>
  );
}
