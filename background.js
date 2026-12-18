'use strict';

// Google Search domains, validated against Chromium's Google domain list.
// Only the bare domain and its www host can match.
const googleSearchDomains = new Set([
  'google.com', 'google.com.hk', 'google.com.tw', 'google.com.sg',
  'google.com.au', 'google.com.br', 'google.com.mx', 'google.co.uk',
  'google.co.jp', 'google.co.kr', 'google.co.in', 'google.co.nz',
  'google.ca', 'google.de', 'google.es', 'google.fr', 'google.it',
  'google.nl', 'google.ru',
]);

function isGoogleSearchResultsUrl(rawUrl) {
  try {
    const url = new URL(rawUrl);
    const domain = url.hostname.replace(/^www\./, '');
    return (url.protocol === 'https:' || url.protocol === 'http:') &&
           googleSearchDomains.has(domain) &&
           url.pathname === '/search' &&
           Boolean(url.searchParams.get('q')?.trim());
  } catch {
    return false;
  }
}

async function removeSearchVisit(url) {
  let lastError;
  for (const delay of [0, 300, 1000]) {
    if (delay) await new Promise((resolve) => setTimeout(resolve, delay));
    try {
      await chrome.history.deleteUrl({ url });
      return;
    } catch (error) {
      lastError = error;
    }
  }
  console.error('Could not remove Google Search history URL after retries:', lastError);
}

chrome.history.onVisited.addListener((item) => {
  if (item.url && isGoogleSearchResultsUrl(item.url)) {
    void removeSearchVisit(item.url);
  }
});
