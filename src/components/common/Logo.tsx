/*
 * SPDX-FileCopyrightText: 2020 Stalwart Labs LLC <hello@stalw.art>
 *
 * SPDX-License-Identifier: AGPL-3.0-only OR LicenseRef-SEL
 *
 * Modified by Lemat Technology (2026): Lemat Mail Console branding.
 */

import { useEffect, useSyncExternalStore } from 'react';
import { useTranslation } from 'react-i18next';
import { getLogoState, loadLogoOnce, subscribeToLogo } from '@/lib/logoCache';

export function DefaultLogo() {
  const { t } = useTranslation();
  return (
    <span className="flex items-center gap-2.5" aria-label={t('logo.brandAlt', 'Lemat Mail Console')} role="img">
      <span
        aria-hidden="true"
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-[17px] font-bold leading-none text-primary-foreground"
      >
        L
      </span>
      <span aria-hidden="true" className="whitespace-nowrap text-[17px] font-semibold tracking-tight">
        Lemat Mail <span className="font-normal text-muted-foreground">Console</span>
      </span>
    </span>
  );
}

export default function Logo() {
  const { t } = useTranslation();
  const logo = useSyncExternalStore(subscribeToLogo, getLogoState, getLogoState);

  useEffect(() => {
    loadLogoOnce();
  }, []);

  if (logo.status === 'custom') {
    return <img src={logo.url} alt={t('logo.alt', 'Logo')} className="h-7 w-auto max-w-[220px] object-contain" />;
  }

  if (logo.status === 'loading') {
    return <span className="block h-7 w-[140px]" aria-hidden="true" />;
  }

  return <DefaultLogo />;
}
