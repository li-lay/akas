import React from 'react';
import { Box, Skeleton } from '@mui/material';

class LoadingStatePlaceholder extends React.Component {
  renderCardSkeletons(cardCount = 4) {
    return Array.from({ length: cardCount }, (unusedValue, index) => (
      <Skeleton
        key={`loading-card-${index}`}
        variant="rounded"
        height={144}
        sx={{ borderRadius: '12px' }}
      />
    ));
  }

  render() {
    const { variant = 'hero', cardCount } = this.props;

    if (variant === 'cards') {
      return (
        <Box
          sx={{
            display: 'grid',
            gap: 2,
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
          }}
        >
          {this.renderCardSkeletons()}
        </Box>
      );
    }

    return (
      <Box sx={{ display: 'grid', gap: 2.5 }}>
        <Skeleton variant="rounded" height={280} sx={{ borderRadius: '12px' }} />
        <Box
          sx={{
            display: 'grid',
            gap: 2,
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
          }}
        >
          {this.renderCardSkeletons(cardCount)}
        </Box>
      </Box>
    );
  }
}

export default LoadingStatePlaceholder;
