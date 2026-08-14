import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

export default function Modal({ isOpen, onClose, title, children, size = 'md' }) {
  const widthStyles = {
    sm: '440px',
    md: '520px',
    lg: '720px',
    xl: '1020px'
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="modal-overlay">
          {/* Backdrop */}
          <motion.div
            className="modal-overlay"
            style={{ position: 'absolute', backgroundColor: 'rgba(2, 6, 23, 0.2)', backdropFilter: 'blur(1px)' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Modal Box */}
          <motion.div
            className="modal-box"
            style={{ maxWidth: widthStyles[size], position: 'relative', zIndex: 1 }}
            initial={{ opacity: 0, y: 15, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 15, scale: 0.98 }}
            transition={{ duration: 0.2 }}
          >
            {/* Header */}
            <div className="modal-header">
              <h3 className="modal-title">
                {title}
              </h3>
              <button
                type="button"
                className="modal-close"
                onClick={onClose}
              >
                <X size={18} />
              </button>
            </div>

            {/* Content body */}
            <div className="modal-content">
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

