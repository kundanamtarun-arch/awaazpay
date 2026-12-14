import React from 'react';

export const MerchantIllustration: React.FC = () => {
  return (
    <div className="relative w-full max-w-md mx-auto">
      <div className="bg-white rounded-3xl border border-borderline shadow-soft p-5 sm:p-6">
        <svg
          viewBox="0 0 420 290"
          className="w-full h-auto"
          role="img"
          aria-label="Merchant speaking into a smartphone to record daily sales in AwaazPay"
        >
          {/* Warm stall canopy */}
          <rect x="20" y="20" width="380" height="250" rx="22" fill="#F7F8F3" />
          <path d="M36 44C36 35 43 28 52 28H368C377 28 384 35 384 44V66H36V44Z" fill="#145C42" />
          <rect x="52" y="28" width="44" height="38" fill="#20A46B" />
          <rect x="140" y="28" width="44" height="38" fill="#20A46B" />
          <rect x="228" y="28" width="44" height="38" fill="#20A46B" />
          <rect x="316" y="28" width="44" height="38" fill="#20A46B" />

          {/* Merchant character */}
          <circle cx="132" cy="126" r="28" fill="#E8B89A" />
          <path d="M104 124C104 106 117 94 132 94C147 94 160 106 160 124C152 114 142 110 132 110C122 110 112 114 104 124Z" fill="#202923" />
          <circle cx="132" cy="108" r="3" fill="#B91C1C" />
          <path d="M123 134C126 138 138 138 141 134" stroke="#202923" strokeWidth="2.5" strokeLinecap="round" />
          {/* Saree / tunic */}
          <path d="M90 220C90 180 108 162 132 162C156 162 174 180 174 220H90Z" fill="#145C42" />
          <path d="M106 165L162 220H142L98 176Z" fill="#F2C94C" />

          {/* Vegetable baskets on counter */}
          <rect x="44" y="218" width="168" height="32" rx="10" fill="#DFD5C5" />
          <circle cx="72" cy="214" r="10" fill="#DC2626" />
          <circle cx="88" cy="216" r="9" fill="#EF4444" />
          <circle cx="182" cy="214" r="11" fill="#20A46B" />
          <circle cx="198" cy="216" r="9" fill="#145C42" />

          {/* Sound waves from merchant to phone */}
          <path d="M174 126C184 116 184 136 174 126" stroke="#20A46B" strokeWidth="3" strokeLinecap="round" />
          <path d="M186 112C198 122 198 134 186 144" stroke="#20A46B" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M200 102C216 118 216 138 200 154" stroke="#F2C94C" strokeWidth="3.5" strokeLinecap="round" />

          {/* Speech bubble */}
          <rect x="176" y="76" width="188" height="38" rx="12" fill="#FFFFFF" stroke="#E2E7DC" strokeWidth="2" />
          <text x="190" y="99" fill="#145C42" fontSize="12" fontWeight="700" fontFamily="sans-serif">
            &quot;Sold vegetables ₹1,500&quot;
          </text>

          {/* Smartphone showing AwaazPay receipt card */}
          <rect x="248" y="124" width="120" height="128" rx="18" fill="#202923" />
          <rect x="255" y="132" width="106" height="112" rx="12" fill="#FFFFFF" />
          <rect x="264" y="142" width="88" height="24" rx="8" fill="#E7F7EF" />
          <text x="272" y="158" fill="#145C42" fontSize="11" fontWeight="700" fontFamily="sans-serif">
            + ₹1,500 Saved
          </text>
          <rect x="264" y="174" width="88" height="10" rx="5" fill="#EEF1E8" />
          <rect x="264" y="191" width="64" height="10" rx="5" fill="#EEF1E8" />
          <circle cx="308" cy="222" r="14" fill="#145C42" />
          <path d="M308 215V225M304 219L308 225L312 219" stroke="#F2C94C" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>

        <div className="mt-4 flex items-center justify-between gap-3 pt-3 border-t border-borderline text-xs sm:text-sm">
          <div className="flex items-center gap-2 text-forest font-semibold">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald inline-block" />
            Works Offline in Telugu, Hindi &amp; English
          </div>
          <span className="px-2.5 py-1 rounded-full bg-turmeric-light text-charcoal font-bold text-xs">
            Zero Typing Needed
          </span>
        </div>
      </div>
    </div>
  );
};
