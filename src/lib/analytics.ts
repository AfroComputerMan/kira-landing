import type { PostHogConfig } from 'posthog-js';

export const EVENTS = {
  ctaClicked: 'cta_clicked',
  calculatorUsed: 'calculator_used',
  sectionReached: 'section_reached',
  faqOpened: 'faq_opened',
  waitlistSubmitted: 'waitlist_submitted',
} as const;

export type EventName = (typeof EVENTS)[keyof typeof EVENTS];

export const SECTIONS = ['privacy', 'problem', 'phone', 'sorting', 'intelligence', 'afford', 'today', 'roadmap', 'faq', 'join'] as const;

export const CONSENT_COOKIE = 'kira_analytics';

export function posthogOptions(apiHost: string): Partial<PostHogConfig> {
  return {
    api_host: apiHost,
    persistence: 'cookie',
    cookie_expiration: 180,
    cross_subdomain_cookie: false,
    consent_persistence_name: CONSENT_COOKIE,
    opt_out_capturing_persistence_type: 'cookie',
    opt_out_capturing_by_default: true,
    opt_out_persistence_by_default: true,
    request_batching: false,
    disable_capture_url_hashes: true,
    mask_personal_data_properties: true,
    respect_dnt: true,
    person_profiles: 'never',
    autocapture: false,
    capture_pageview: true,
    capture_pageleave: false,
    capture_heatmaps: true,
    capture_dead_clicks: false,
    capture_performance: false,
    capture_exceptions: false,
    disable_session_recording: true,
    session_recording: { maskAllInputs: true },
    disable_surveys: true,
    advanced_disable_flags: true,
    disable_external_dependency_loading: true,
    mask_all_element_attributes: true,
    mask_all_text: true,
  };
}

type PrivacySignals = {
  doNotTrack?: unknown;
  msDoNotTrack?: unknown;
  globalPrivacyControl?: unknown;
};

const isYes = (value: unknown) => value === true || value === 1 || value === '1' || value === 'yes';

export function trackingRefused(nav: PrivacySignals): boolean {
  return [nav.doNotTrack, nav.msDoNotTrack, nav.globalPrivacyControl].some(isYes);
}
