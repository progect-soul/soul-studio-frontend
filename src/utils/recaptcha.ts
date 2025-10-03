export async function getRecaptchaToken(action: string): Promise<string> {
  // Return a dummy token or handle appropriately if reCAPTCHA is disabled
  if (!process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY) {
    console.warn('reCAPTCHA site key not configured, returning dummy token.');
    return 'dummy-recaptcha-token-for-dev';
  }

  // @ts-ignore
  if (typeof window !== 'undefined' && (!window.grecaptcha || !window.grecaptcha.execute)) {
    console.warn('reCAPTCHA not loaded, returning dummy token.');
    return 'dummy-recaptcha-token-for-dev';
  }

  // @ts-ignore
  if (typeof window !== 'undefined') {
    // @ts-ignore
    return await window.grecaptcha.execute(process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY, { action });
  }
  
  // Fallback for non-browser environments (e.g., server-side rendering if this function were ever called there)
  console.warn('reCAPTCHA cannot be executed outside of a browser environment, returning dummy token.');
  return 'dummy-recaptcha-token-for-ssr-or-disabled';
} 