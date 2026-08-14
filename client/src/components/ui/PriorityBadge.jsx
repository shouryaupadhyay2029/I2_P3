import React from 'react';
import Badge from './Badge';

export default function PriorityBadge({ priority = 'Medium', className = '' }) {
  const getVariant = () => {
    switch (priority.toLowerCase()) {
      case 'low':
        return 'neutral';
      case 'medium':
        return 'warning';
      case 'high':
        return 'danger';
      default:
        return 'neutral';
    }
  };

  return (
    <Badge variant={getVariant()} className={className}>
      {priority}
    </Badge>
  );
}
