/*
 * SPDX-FileCopyrightText: 2020 Stalwart Labs LLC <hello@stalw.art>
 *
 * SPDX-License-Identifier: AGPL-3.0-only OR LicenseRef-SEL
 *
 * Modified by Lemat Technology (2026): instead of a licence offer, this points to the
 * Lemat Mail admin pages that cover the same ground. Nothing is unlocked here.
 */

import { useTranslation } from 'react-i18next';
import { ExternalLink, Info } from 'lucide-react';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { LEMAT_ADMIN_PAGES, lematAdminUrl } from '@/lib/lematAdmin';

interface EnterpriseUpsellProps {
  open: boolean;
  onClose: () => void;
}

export function EnterpriseUpsell({ open, onClose }: EnterpriseUpsellProps) {
  const { t } = useTranslation();

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="gap-6">
        <DialogHeader className="space-y-4">
          <span
            className="grid size-11 place-items-center rounded-[13px] bg-highlight text-highlight-foreground max-sm:mx-auto"
            aria-hidden="true"
          >
            <Info className="h-5 w-5" />
          </span>
          <DialogTitle>{t('lemat.notHereTitle', 'Not available in this console')}</DialogTitle>
          <DialogDescription>
            {t(
              'lemat.notHereBody',
              'This part is not included in Lemat Mail Console. The Lemat Mail admin has its own pages for server status, delivery history, logs, the mail queue and deleted mail.',
            )}
          </DialogDescription>
        </DialogHeader>
        <ul className="grid gap-1.5 text-sm">
          {LEMAT_ADMIN_PAGES.map((p) => (
            <li key={p.tab}>
              <a
                href={lematAdminUrl(p.tab)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-medium text-brand-text underline-offset-4 hover:underline"
              >
                {t(p.key, p.label)}
                <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
              </a>
            </li>
          ))}
        </ul>
        <DialogFooter className="gap-2 sm:items-center">
          <Button variant="outline" onClick={onClose}>
            {t('common.close')}
          </Button>
          <Button asChild>
            <a href={lematAdminUrl()} target="_blank" rel="noopener noreferrer">
              {t('lemat.openAdmin', 'Open Lemat Mail admin')}
            </a>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
