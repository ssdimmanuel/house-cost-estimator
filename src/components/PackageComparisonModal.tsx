import React from 'react';
import {
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { QUALITY_TIERS } from '../data/estimationData';
import { QualityTierId } from '../types';
import { formatNumberIN } from '../utils/formatters';

interface PackageComparisonModalProps {
  isOpen: boolean;
  selectedTier: QualityTierId;
  onSelectTier: (tier: QualityTierId) => void;
  onClose: () => void;
}

interface BrandComparisonRow {
  category: string;
  basic: string;
  standard: string;
  premium: string;
  luxury: string;
}

const BRAND_SPEC_MATRIX: BrandComparisonRow[] = [
  {
    category: 'Cement (OPC 53 / PPC)',
    basic: 'Dalmia / Coromandel / Zuari ISI',
    standard: 'ACC / Birla / UltraTech PPC',
    premium: 'UltraTech OPC 53 / ACC Gold',
    luxury: 'UltraTech Weather Plus / ACC F2R',
  },
  {
    category: 'TMT Steel',
    basic: 'ISI Fe500D Local Branded TMT',
    standard: 'JSW Neosteel / Vizag Fe550D',
    premium: 'Tata Tiscon / JSW Fe550D',
    luxury: 'Tata Tiscon SD (Anti-Corrosion)',
  },
  {
    category: 'Bricks & Masonry',
    basic: 'Standard Kiln Red Bricks (6"/4")',
    standard: 'Wire-Cut Red Bricks / Solid Blocks',
    premium: 'Renacon AAC Blocks / Wire-Cut',
    luxury: 'High-Density AAC + Thermal Coat',
  },
  {
    category: 'Flooring & Wall Tiles',
    basic: 'Ceramic Tiles (up to ₹45/sq.ft)',
    standard: 'Kajaria / Somany Vitrified (₹75/sq.ft)',
    premium: 'Large-Format Vitrified / Granite (₹120/sq.ft)',
    luxury: 'Italian Marble & Wooden Flooring (₹250+/sq.ft)',
  },
  {
    category: 'Doors & Main Entry',
    basic: 'Sal Wood Frame + Flush Doors',
    standard: 'Hardwood Main Door + WPC Rooms',
    premium: 'Burma Teak Main Door + Veneer Rooms',
    luxury: 'Designer Teak Main + Smart Digital Lock',
  },
  {
    category: 'Windows & Safety Grills',
    basic: '2-Track Aluminium + MS Grill',
    standard: '3-Track UPVC Sliding + Mosquito Mesh',
    premium: 'Fenesta UPVC + Toughened Glass',
    luxury: 'Fenesta Soundproof + Architectural SS',
  },
  {
    category: 'Kitchen Counter & Sink',
    basic: 'Black Granite + SS Single Sink',
    standard: 'Sadarahalli Granite + Carysil Sink',
    premium: 'Quartz Platform + Designer Sink + Dado',
    luxury: 'Premium Quartz + Island & Chimney Prep',
  },
  {
    category: 'Plumbing & Sanitaryware',
    basic: 'Ashirvad Pipes + Cera Basic',
    standard: 'Ashirvad CPVC + Hindware / Jaquar',
    premium: 'Ashirvad + Jaquar Concealed Diverters',
    luxury: 'Kohler / Grohe Luxury Bath Fittings',
  },
  {
    category: 'Electrical & Switches',
    basic: 'Anchor Wires + Modular Switches',
    standard: 'Finolex FRLS Wires + Anchor Roma',
    premium: 'Finolex FRLS + Legrand Myrius',
    luxury: 'Polycab FRLS + Schneider / Smart Home',
  },
  {
    category: 'Wall Putty & Painting',
    basic: 'JK Putty + Asian Tractor Emulsion',
    standard: 'Birla Putty + Asian Paints Apcolite',
    premium: 'Birla Putty + Asian Paints Royale & Apex',
    luxury: 'Royale Play Texture + Apex Ultima Protek',
  },
];

export const PackageComparisonModal: React.FC<PackageComparisonModalProps> = ({
  isOpen,
  selectedTier,
  onSelectTier,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/65 p-3 sm:p-5 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-stone-200 bg-[#064E3B] px-5 py-4 text-white">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 border border-amber-400/40 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-200">
              <ShieldCheck className="h-3 w-3" />
              Space Designers &amp; Constructions · Material Transparency
            </div>
            <h3 className="mt-1.5 font-display text-lg font-extrabold text-white">
              Side-by-Side Package &amp; Brand Comparison
            </h3>
            <p className="text-xs text-emerald-100/85">
              Compare exact material brands across Budget, Standard, Premium &amp;
              Luxury packages — click any package below to apply it instantly.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close package comparison"
            className="rounded-lg p-1.5 text-emerald-200 hover:bg-white/10 hover:text-white transition cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Table Body */}
        <div className="overflow-auto flex-1">
          <table className="w-full min-w-[760px] border-collapse text-left text-xs">
            <thead className="sticky top-0 z-10 bg-stone-50 shadow-2xs">
              <tr className="border-b border-stone-200">
                <th className="w-[20%] px-4 py-3.5 text-[11px] font-extrabold uppercase tracking-wider text-stone-500">
                  Material / Spec
                </th>
                {QUALITY_TIERS.map((tier) => {
                  const isSelected = selectedTier === tier.id;
                  const isPopular = tier.id === 'standard';
                  return (
                    <th
                      key={tier.id}
                      className={`w-[20%] px-3.5 py-3.5 align-top border-l border-stone-200 ${
                        isSelected ? 'bg-emerald-50/90' : 'bg-stone-50'
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-display text-sm font-extrabold text-stone-900">
                          {tier.label}
                        </span>
                        {isPopular && (
                          <span className="inline-flex items-center gap-0.5 rounded-full bg-teal-600 px-1.5 py-0.5 text-[9px] font-bold text-white">
                            <Sparkles className="h-2.5 w-2.5" />
                            Popular
                          </span>
                        )}
                        {isSelected && (
                          <span className="inline-flex items-center gap-0.5 rounded-full bg-[#064E3B] px-1.5 py-0.5 text-[9px] font-bold text-amber-300">
                            <CheckCircle2 className="h-2.5 w-2.5" />
                            Selected
                          </span>
                        )}
                      </div>
                      <div className="mt-1 font-mono-num text-xs font-extrabold text-[#064E3B]">
                        ~₹{formatNumberIN(tier.approxRatePerSqFt)} / sq.ft.
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>

            <tbody className="divide-y divide-stone-100">
              {BRAND_SPEC_MATRIX.map((row, idx) => (
                <tr
                  key={row.category}
                  className={idx % 2 === 0 ? 'bg-white' : 'bg-stone-50/50'}
                >
                  <td className="px-4 py-3 font-bold text-stone-900">
                    {row.category}
                  </td>
                  {(['basic', 'standard', 'premium', 'luxury'] as QualityTierId[]).map(
                    (tierId) => {
                      const isSelected = selectedTier === tierId;
                      return (
                        <td
                          key={tierId}
                          className={`px-3.5 py-3 border-l border-stone-100 leading-snug ${
                            isSelected
                              ? 'bg-emerald-50/45 font-semibold text-stone-900'
                              : 'text-stone-600'
                          }`}
                        >
                          {row[tierId]}
                        </td>
                      );
                    }
                  )}
                </tr>
              ))}
            </tbody>

            {/* Footer Select Buttons Row */}
            <tfoot className="sticky bottom-0 bg-white border-t-2 border-stone-200">
              <tr>
                <td className="px-4 py-3 text-[11px] font-semibold text-stone-500">
                  Choose Package
                </td>
                {QUALITY_TIERS.map((tier) => {
                  const isSelected = selectedTier === tier.id;
                  return (
                    <td
                      key={tier.id}
                      className={`px-3.5 py-3 border-l border-stone-100 ${
                        isSelected ? 'bg-emerald-50/50' : ''
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          onSelectTier(tier.id);
                          onClose();
                        }}
                        className={`w-full rounded-xl px-3 py-2 text-xs font-bold transition cursor-pointer ${
                          isSelected
                            ? 'bg-[#064E3B] text-amber-300 shadow-xs'
                            : 'bg-stone-100 text-stone-800 hover:bg-[#064E3B] hover:text-white'
                        }`}
                      >
                        {isSelected ? '✓ Currently Selected' : `Select ${tier.label.split(' ')[0]}`}
                      </button>
                    </td>
                  );
                })}
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
};
