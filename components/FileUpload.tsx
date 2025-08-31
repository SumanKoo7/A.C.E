import React, { useState, useCallback } from 'react';
import { DocumentPlusIcon } from './icons/DocumentPlusIcon';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  isLoading: boolean;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect, isLoading }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDrag = useCallback((e: React.DragEvent<HTMLLabelElement>, dragState: boolean) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isLoading) {
      setIsDragging(dragState);
    }
  }, [isLoading]);

  const handleDrop = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (!isLoading && e.dataTransfer.files && e.dataTransfer.files[0]) {
      onFileSelect(e.dataTransfer.files[0]);
    }
  }, [isLoading, onFileSelect]);
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onFileSelect(e.target.files[0]);
    }
  };

  const borderStyle = isDragging 
    ? 'border-purple-500 ring-2 ring-purple-500/50' 
    : 'border-slate-600 group-hover:border-purple-500';

  const textStyle = isDragging 
    ? 'text-purple-300' 
    : 'text-slate-400 group-hover:text-purple-400';

  return (
    <div className="w-full text-center">
      <h2 className="text-3xl font-bold text-white">Evaluate Your CGPA Instantly</h2>
      <p className="mt-2 text-slate-300">
          Upload a screenshot of your academic results to let our AI work its magic.
      </p>
      <label
        htmlFor="file-upload"
        onDragEnter={(e) => handleDrag(e, true)}
        onDragOver={(e) => handleDrag(e, true)}
        onDragLeave={(e) => handleDrag(e, false)}
        onDrop={handleDrop}
        className={`mt-6 group w-full p-8 flex flex-col items-center justify-center rounded-lg border-2 border-dashed transition-all duration-300 ${borderStyle} ${isLoading ? 'cursor-not-allowed opacity-50' : 'cursor-pointer bg-slate-800/30'}`}
      >
        <DocumentPlusIcon className={`h-12 w-12 mb-4 transition-colors duration-300 ${textStyle}`} />
        <p className="font-semibold text-slate-200">
          <span className="text-purple-400">Click to upload</span> or drag and drop
        </p>
        <p className="text-sm text-slate-400 mt-1">PNG or JPG supported</p>
        <input
          type="file"
          id="file-upload"
          className="sr-only"
          onChange={handleFileChange}
          accept="image/png, image/jpeg"
          disabled={isLoading}
        />
      </label>
    </div>
  );
};