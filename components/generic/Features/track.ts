/** Tells Google Analytics which feature page sent someone into the product. */
export const trackCta = (slug: string, label: string) => {
  const { gtag } = window as unknown as { gtag?: (...args: unknown[]) => void };

  // blocked or not loaded yet: the click still has to work
  if (typeof gtag === 'function') {
    gtag('event', 'feature_cta', { send_to: 'G-S67JFT2KZW', feature: slug, label });
  }
};
