import React from 'react';

/**
 * The brand mark: a sun tucked behind a cloud on a rounded tile. Inline SVG so
 * it inherits the page font metrics, needs no network request, and can be
 * rendered at any size. `public/favicon.svg` carries the same artwork for the
 * browser tab.
 */
class AkasBrandMark extends React.Component {
  render() {
    const { size = 32, title = 'Akas weather app' } = this.props;

    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        role="img"
        aria-label={title}
        style={{ display: 'block', flexShrink: 0 }}
      >
        <defs>
          <linearGradient id="akasBrandTile" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#16243c" />
            <stop offset="1" stopColor="#070d18" />
          </linearGradient>
          <linearGradient id="akasBrandSun" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffd97a" />
            <stop offset="1" stopColor="#f59e0b" />
          </linearGradient>
          <linearGradient id="akasBrandCloud" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f2f9ff" />
            <stop offset="1" stopColor="#9cc9f5" />
          </linearGradient>
        </defs>

        <rect width="64" height="64" rx="14" fill="url(#akasBrandTile)" />
        <circle cx="43" cy="22" r="9.5" fill="url(#akasBrandSun)" />
        <path
          d="M21.6 47.5h21.2a8.4 8.4 0 0 0 1.1-16.7 12.6 12.6 0 0 0-24.1-1.6 8.6 8.6 0 0 0 1.8 18.3Z"
          fill="url(#akasBrandCloud)"
        />
      </svg>
    );
  }
}

export default AkasBrandMark;
