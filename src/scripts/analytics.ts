import posthog from 'posthog-js';
import { PUBLIC_POSTHOG_HOST, PUBLIC_POSTHOG_KEY } from 'astro:env/client';
import { EVENTS, posthogOptions, trackingRefused, type EventName } from '../lib/analytics';

const enabled = Boolean(PUBLIC_POSTHOG_KEY) && !trackingRefused(navigator);

if (enabled) posthog.init(PUBLIC_POSTHOG_KEY!, posthogOptions(PUBLIC_POSTHOG_HOST));

export function track(event: EventName, properties?: Record<string, string>) {
  if (enabled) posthog.capture(event, properties);
}

document.addEventListener('click', (event) => {
  const cta = (event.target as Element).closest<HTMLElement>('[data-cta]');
  if (cta) track(EVENTS.ctaClicked, { placement: cta.dataset.cta! });
});
