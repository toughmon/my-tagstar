import React from 'react';
import Svg, { Rect } from 'react-native-svg';

interface SampleQrSvgProps {
  size?: number;
}

export function SampleQrSvg({ size = 144 }: SampleQrSvgProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Rect width="100" height="100" fill="#FFFFFF" />
      {/* Top-left finder */}
      <Rect x="6" y="6" width="26" height="26" fill="#0B0E17" />
      <Rect x="10" y="10" width="18" height="18" fill="#FFFFFF" />
      <Rect x="14" y="14" width="10" height="10" fill="#0B0E17" />
      {/* Top-right finder */}
      <Rect x="68" y="6" width="26" height="26" fill="#0B0E17" />
      <Rect x="72" y="10" width="18" height="18" fill="#FFFFFF" />
      <Rect x="76" y="14" width="10" height="10" fill="#0B0E17" />
      {/* Bottom-left finder */}
      <Rect x="6" y="68" width="26" height="26" fill="#0B0E17" />
      <Rect x="10" y="72" width="18" height="18" fill="#FFFFFF" />
      <Rect x="14" y="76" width="10" height="10" fill="#0B0E17" />
      {/* Data modules */}
      <Rect x="38" y="8" width="6" height="6" fill="#0B0E17" />
      <Rect x="50" y="8" width="12" height="6" fill="#0B0E17" />
      <Rect x="38" y="20" width="12" height="6" fill="#0B0E17" />
      <Rect x="56" y="20" width="6" height="6" fill="#0B0E17" />
      <Rect x="8" y="38" width="6" height="12" fill="#0B0E17" />
      <Rect x="20" y="38" width="12" height="6" fill="#0B0E17" />
      <Rect x="38" y="38" width="6" height="6" fill="#0B0E17" />
      <Rect x="50" y="38" width="12" height="12" fill="#0B0E17" />
      <Rect x="68" y="38" width="6" height="6" fill="#0B0E17" />
      <Rect x="80" y="38" width="14" height="6" fill="#0B0E17" />
      <Rect x="14" y="50" width="18" height="6" fill="#0B0E17" />
      <Rect x="38" y="50" width="6" height="12" fill="#0B0E17" />
      <Rect x="68" y="50" width="12" height="6" fill="#0B0E17" />
      <Rect x="86" y="50" width="8" height="12" fill="#0B0E17" />
      <Rect x="38" y="68" width="12" height="6" fill="#0B0E17" />
      <Rect x="56" y="68" width="6" height="12" fill="#0B0E17" />
      <Rect x="68" y="68" width="14" height="14" fill="#0B0E17" />
      <Rect x="88" y="68" width="6" height="6" fill="#0B0E17" />
      <Rect x="38" y="80" width="6" height="14" fill="#0B0E17" />
      <Rect x="50" y="86" width="12" height="8" fill="#0B0E17" />
      <Rect x="74" y="88" width="20" height="6" fill="#0B0E17" />
    </Svg>
  );
}
