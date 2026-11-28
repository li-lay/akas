import React from 'react';

const SHARED_SVG_PROPS = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.7,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
};

const CLOUD_OUTLINE_PATH =
  'M9.2 23.4h12.9a4.6 4.6 0 0 0 .5-9.17 6.6 6.6 0 0 0-12.55-1.9A4.65 4.65 0 0 0 9.2 23.4Z';

/**
 * Hand-drawn SVG icon set so the dashboard needs no icon font or image
 * requests. Pure props in, markup out: no state, no side effects.
 */
class WeatherConditionIcon extends React.Component {
  renderClearDay() {
    return (
      <g>
        <circle cx="16" cy="16" r="6.4" />
        <path d="M16 3.2v3M16 25.8v3M3.2 16h3M25.8 16h3M6.9 6.9l2.1 2.1M23 23l2.1 2.1M25.1 6.9 23 9M9 23l-2.1 2.1" />
      </g>
    );
  }

  renderClearNight() {
    return (
      <g>
        <path d="M22.6 19.9a9.2 9.2 0 1 1-10.1-12 7.4 7.4 0 0 0 10.1 12Z" />
        <path d="M24.4 6.4v2.4M23.2 7.6h2.4" strokeWidth="1.3" />
      </g>
    );
  }

  renderClouds() {
    const { isNight } = this.props;

    return (
      <g>
        {isNight ? (
          <path
            d="M21.6 8.4a4 4 0 1 1-4.4-5 3.2 3.2 0 0 0 4.4 5Z"
            opacity="0.85"
            strokeWidth="1.4"
          />
        ) : null}
        <path d={CLOUD_OUTLINE_PATH} />
        <path d="M6.4 12.8a4.2 4.2 0 0 1 3.3-1.9" opacity="0.55" strokeWidth="1.2" />
      </g>
    );
  }

  renderRain() {
    return (
      <g>
        <path d={CLOUD_OUTLINE_PATH} />
        <path d="M11.4 26.2 10 29M16.4 26.2 15 29M21.4 26.2 20 29" />
      </g>
    );
  }

  renderDrizzle() {
    return (
      <g>
        <path d={CLOUD_OUTLINE_PATH} />
        <path d="M12.2 26.4v1.6M17.2 26.4v1.6" strokeWidth="2" />
      </g>
    );
  }

  renderThunderstorm() {
    return (
      <g>
        <path d={CLOUD_OUTLINE_PATH} />
        <path d="m17.2 24.4-3.4 4.6h2.9l-1.5 3.2" />
      </g>
    );
  }

  renderSnow() {
    return (
      <g>
        <path d={CLOUD_OUTLINE_PATH} />
        <path d="M11.6 27.2h.01M16.2 28.4h.01M20.6 27.2h.01" strokeWidth="2.4" />
        <path d="M11.6 25.4v-1.4M16.2 26.2v-1.4M20.6 25.4v-1.4" strokeWidth="1" opacity="0.7" />
      </g>
    );
  }

  renderFog() {
    return (
      <g>
        <path d={CLOUD_OUTLINE_PATH} opacity="0.75" />
        <path d="M7.4 27.2h17.2M10.6 30.2h11.4" />
      </g>
    );
  }

  renderIconMarkup() {
    const { conditionGroup, isNight } = this.props;

    if (conditionGroup === 'clear') {
      return isNight ? this.renderClearNight() : this.renderClearDay();
    }

    if (conditionGroup === 'rain') {
      return this.renderRain();
    }

    if (conditionGroup === 'drizzle') {
      return this.renderDrizzle();
    }

    if (conditionGroup === 'thunderstorm') {
      return this.renderThunderstorm();
    }

    if (conditionGroup === 'snow') {
      return this.renderSnow();
    }

    if (conditionGroup === 'fog') {
      return this.renderFog();
    }

    return this.renderClouds();
  }

  render() {
    const { size = 64, color = 'currentColor', ariaLabel } = this.props;

    return (
      <span
        role="img"
        aria-label={ariaLabel ?? 'Weather condition'}
        style={{
          display: 'inline-flex',
          width: size,
          height: size,
          color,
          filter: 'drop-shadow(0 6px 18px rgba(2, 6, 23, 0.35))',
        }}
      >
        <svg viewBox="0 0 32 32" width="100%" height="100%" {...SHARED_SVG_PROPS}>
          {this.renderIconMarkup()}
        </svg>
      </span>
    );
  }
}

export default WeatherConditionIcon;
