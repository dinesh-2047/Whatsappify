'use client';

import React, { useRef, useState } from 'react';
import { FileArchive, Sparkles, Upload, ShieldCheck, AlertCircle } from 'lucide-react';

export default function UploadDropzone({ onFileSelected, onLoadSample, isParsing, error }) {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = (files) => {
    const file = files?.[0];
    if (file) onFileSelected(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    handleFiles(e.dataTransfer?.files);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  return (
    <div className="dropzone-card">
      <div
        role="button"
        tabIndex={0}
        aria-label="Upload WhatsApp export .zip or .txt file"
        className={`dropzone-area ${isDragging ? 'is-dragging' : ''} ${
          isParsing ? 'is-loading' : ''
        }`}
        onClick={() => !isParsing && inputRef.current?.click()}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && !isParsing) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".zip,.txt,application/zip,text/plain"
          className="sr-only"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = '';
          }}
        />

        <div className="dropzone-icon-wrap" aria-hidden="true">
          {isParsing ? (
            <div className="spinner" />
          ) : (
            <FileArchive size={26} strokeWidth={1.75} />
          )}
        </div>

        <h2 className="dropzone-title">
          {isParsing ? 'Unpacking your chat archive…' : 'Drop your WhatsApp .zip or .txt file'}
        </h2>

        <p className="dropzone-sub">
          Works with both <strong>iPhone (_chat.txt)</strong> and{' '}
          <strong>Android (WhatsApp Chat.zip)</strong> exports — including photos, voice
          notes, stickers, and documents.
        </p>

        <div className="dropzone-actions">
          <button
            type="button"
            className="btn-primary"
            disabled={isParsing}
            onClick={(e) => {
              e.stopPropagation();
              inputRef.current?.click();
            }}
          >
            <Upload size={16} />
            <span>Choose .zip or .txt file</span>
          </button>

          <button
            type="button"
            className="btn-secondary"
            disabled={isParsing}
            onClick={(e) => {
              e.stopPropagation();
              onLoadSample();
            }}
          >
            <Sparkles size={15} />
            <span>Try sample chat</span>
          </button>
        </div>

        <div className="dropzone-trust">
          <ShieldCheck size={14} />
          <span>Runs 100% locally in your browser · No server upload · Free forever</span>
        </div>
      </div>

      {error && (
        <div className="error-banner" role="alert">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}

