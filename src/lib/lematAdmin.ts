/*
 * SPDX-FileCopyrightText: 2026 Lemat Technology
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

/** Pages of the Lemat Mail admin that stand in for features this console does not offer. */
export const LEMAT_ADMIN_PAGES = [
  { tab: 'server', key: 'lemat.server', label: 'Server dashboard', icon: 'activity' },
  { tab: 'history', key: 'lemat.history', label: 'Delivery history', icon: 'send' },
  { tab: 'logs', key: 'lemat.logs', label: 'Server logs', icon: 'file-text' },
  { tab: 'delivery', key: 'lemat.delivery', label: 'Mail delivery & queue', icon: 'inbox' },
  { tab: 'deleted', key: 'lemat.deleted', label: 'Deleted mail', icon: 'trash-2' },
] as const;

/**
 * The Lemat Mail admin lives on the webmail host: mail.<domain> → webmail.<domain>.
 * On any other host (local development) it is the same host.
 */
export function lematAdminUrl(tab?: string, loc: Pick<Location, 'protocol' | 'hostname' | 'port'> = window.location): string {
  const host = loc.hostname.startsWith('mail.') ? `webmail.${loc.hostname.slice(5)}` : loc.hostname;
  const port = loc.port && !loc.hostname.startsWith('mail.') ? `:${loc.port}` : '';
  return `${loc.protocol}//${host}${port}/admin?s=platform${tab ? `&tab=${encodeURIComponent(tab)}` : ''}`;
}
