import { images } from "./data"

/**
 * The HaMerchav mark: "המרחב" framed by a ring that is solid over the top and dissolves into particles towards a
 * narrow bottom opening (an echo of ח). Transparent SVG in #383838 (public/assets/logo.svg, made by
 * scripts/make-logo.py). Size it by height; the width follows the artwork (width/height attributes keep its ratio).
 */
export default function Logo({ className = "h-12", light = false }: { className?: string; light?: boolean }) {
  // light: the ivory copy (public/assets/logo-light.svg) for dark backgrounds.
  return (
    <img
      alt="המרחב"
      className={`w-auto ${className}`}
      height={901}
      src={light ? images.logoLight : images.logo}
      width={872}
    />
  )
}
