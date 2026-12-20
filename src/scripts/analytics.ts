import type { PostHog } from 'posthog-js';
import { PUBLIC_POSTHOG_HOST, PUBLIC_POSTHOG_KEY } from 'astro:env/client';
import { CONSENT_COOKIE, EVENTS, posthogOptions, trackingRefused, type EventName } from '../lib/analytics';

let analytics: PostHog | undefined;
const choice = () => document.cookie.split('; ').find(c => c.startsWith(CONSENT_COOKIE + '='))?.split('=')[1];

async function start() {
  const { default: posthog } = await import('posthog-js/no-external');
  if (choice() !== '1' || trackingRefused(navigator)) return;
  if (analytics) {
    analytics.set_config({ capture_heatmaps: true });
    analytics.opt_in_capturing();
  } else {
    analytics = posthog.init(PUBLIC_POSTHOG_KEY!, posthogOptions(PUBLIC_POSTHOG_HOST));
  }
}

if (PUBLIC_POSTHOG_KEY && !trackingRefused(navigator) && 'showPopover' in HTMLElement.prototype) {
  const notice = document.querySelector<HTMLElement>('#cookies')!;
  document.querySelector<HTMLElement>('#cookie-settings')!.hidden = false;
  notice.hidden = false;
  if (choice() === '1') start();
  else if (choice() !== '0') notice.showPopover();

  notice.addEventListener('click', event => {
    if (!(event.target instanceof HTMLButtonElement)) return;
    const value = event.target.value;
    document.cookie = `${CONSENT_COOKIE}=${value}; Path=/; Max-Age=15552000; SameSite=Lax${location.protocol === 'https:' ? '; Secure' : ''}`;
    notice.hidePopover();
    if (value === '1') start();
    else {
      analytics?.set_config({ capture_heatmaps: false });
      analytics?.opt_out_capturing();
    }
  });
}

export function track(event: EventName, properties?: Record<string, string>) {
  analytics?.capture(event, properties);
}

document.addEventListener('click', (event) => {
  const cta = (event.target as Element).closest<HTMLElement>('[data-cta]');
  if (cta) track(EVENTS.ctaClicked, { placement: cta.dataset.cta! });
});
