import React from 'react';
import Badge from './Badge';

export default function StatusBadge({ status = 'Todo', className = '' }) {
  const getVariant = () => {
    switch (status.toLowerCase()) {
      case 'todo':
        return 'neutral';
      case 'in progress':
      case 'started':
        return 'primary';
      case 'completed':
      case 'done':
        return 'success';
      case 'overdue':
      case 'delayed':
        return 'danger';
      default:
        return 'neutral';
    }
  };

  return (
    <Badge variant={getVariant()} className={className}>
      {status}
    </Badge>
  );
}
