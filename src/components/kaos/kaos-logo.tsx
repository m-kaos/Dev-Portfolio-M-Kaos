import React, { forwardRef } from 'react';
import { LOGO_PATH, LOGO_VIEWBOX } from '../../lib/logo';

interface KaosLogoProps extends React.SVGProps<SVGSVGElement> {
  /** Accessible name. Omit for a decorative mark. */
  title?: string;
  pathRef?: React.Ref<SVGPathElement>;
  pathProps?: React.SVGProps<SVGPathElement>;
}

/** The mark itself. Height drives size; width follows the 32.5:100 ratio. */
export const KaosLogo = forwardRef<SVGSVGElement, KaosLogoProps>(function KaosLogo(
  { title, pathRef, pathProps, fill = 'currentColor', ...rest },
  ref,
) {
  return (
    <svg
      ref={ref}
      viewBox={LOGO_VIEWBOX}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      focusable="false"
      {...rest}
    >
      <path ref={pathRef} d={LOGO_PATH} fill={fill} {...pathProps} />
    </svg>
  );
});
