import React from 'react';
import './InfoCallout.css';

export default function InfoCallout({
  type = 'info', // 'info' | 'warning' | 'success' | 'alert'
  title,
  children
}) {
  const getIcon = () => {
    switch (type) {
      case 'warning':
        return '⚠️';
      case 'success':
        return '✅';
      case 'alert':
        return '🚨';
      case 'info':
      default:
        return 'ℹ️';
    }
  };

  return (
    <div className={`info-callout callout-${type}`}>
      <span className="callout-icon">{getIcon()}</span>
      <div className="callout-content">
        {title && <h5 className="callout-title">{title}</h5>}
        <div className="callout-body">{children}</div>
      </div>
    </div>
  );
}
