import React from 'react';
import { Inbox } from 'lucide-react';

export default function EmptyState({ title = 'No results found', description = 'Try adjusting your search or filters.', icon: Icon = Inbox }) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">
        <Icon size={24} />
      </div>
      <h3 className="empty-state-title">{title}</h3>
      <p className="empty-state-desc">{description}</p>
    </div>
  );
}

