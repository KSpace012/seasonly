import { X } from 'lucide-react';

interface SizeGuideModalProps {
  open: boolean;
  onClose: () => void;
  categorySlug?: string;
}

export function SizeGuideModal({ open, onClose, categorySlug }: SizeGuideModalProps) {
  if (!open) return null;

  const isFootwear = categorySlug === 'waterproof-shoes';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="animate-fade-in absolute inset-0 bg-[#171717]/50 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Size Guide"
        className="animate-scale-in relative z-10 max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-sm bg-[#FAF9F6] p-6 shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#E5E2DC] pb-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#6E6C67]">
              SEASONLY Fit Guide
            </p>
            <h3 className="mt-0.5 text-xl font-semibold text-[#171717]">
              {isFootwear ? 'Footwear Size Chart' : 'Apparel Size Chart (Inches)'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close size guide"
            className="flex h-9 w-9 items-center justify-center rounded-sm text-[#171717] hover:bg-[#EEEEEC]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-[#6E6C67]">
          All SEASONLY silhouettes are cut for modern Indian sizing with subtle ease for layering and breathability. If you sit between sizes, choose the larger size for a relaxed editorial drape.
        </p>

        <div className="mt-5 overflow-x-auto rounded-sm border border-[#E5E2DC] bg-white">
          {isFootwear ? (
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E5E2DC] bg-[#F3F1EC] text-[#171717]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Size Code</th>
                  <th className="px-4 py-3 font-semibold">UK / IN</th>
                  <th className="px-4 py-3 font-semibold">EU</th>
                  <th className="px-4 py-3 font-semibold">Foot Length (cm)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEEEEC] text-[#303030]">
                {[
                  ['S', '6', '40', '24.8'],
                  ['M', '7–8', '41–42', '26.2'],
                  ['L', '9', '43', '27.1'],
                  ['XL', '10', '44', '27.9'],
                  ['XXL', '11', '45', '28.8'],
                ].map((row) => (
                  <tr key={row[0]}>
                    {row.map((cell, i) => (
                      <td key={i} className={`px-4 py-3 ${i === 0 ? 'font-semibold text-[#171717]' : ''}`}>
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E5E2DC] bg-[#F3F1EC] text-[#171717]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Size</th>
                  <th className="px-4 py-3 font-semibold">Chest</th>
                  <th className="px-4 py-3 font-semibold">Waist</th>
                  <th className="px-4 py-3 font-semibold">Hip</th>
                  <th className="px-4 py-3 font-semibold">Shoulder</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEEEEC] text-[#303030]">
                {[
                  ['XS', '34–36', '28–29', '35–36', '16.5'],
                  ['S', '36–38', '30–31', '37–38', '17.2'],
                  ['M', '38–40', '32–33', '39–40', '18.0'],
                  ['L', '40–42', '34–35', '41–42', '18.8'],
                  ['XL', '42–44', '36–38', '43–44', '19.5'],
                  ['XXL', '44–46', '38–40', '45–47', '20.3'],
                ].map((row) => (
                  <tr key={row[0]}>
                    {row.map((cell, i) => (
                      <td key={i} className={`px-4 py-3 ${i === 0 ? 'font-semibold text-[#171717]' : ''}`}>
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
