'use client';

import { useEffect } from 'react';

export default function SupportPage() {
  useEffect(() => {
    window.open('https://help.usesurge.com/en/', '_blank', 'noopener,noreferrer');
  }, []);

  return null;
}
