import React, { useRef } from "react";

const ALLOWED = {
  "application/pdf": "PDF",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "DOCX",
  "image/jpeg": "JPG",
  "image/png": "PNG",
  "image/webp": "WEBP",
};

function FileUpload({ onFileSelect, onError, disabled = false }) {
  const inputRef = useRef();

  const handleChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!ALLOWED[file.type]) {
      onError?.("Only PDF, DOCX, JPG, PNG, and WEBP files are allowed.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      onError?.("File size must be under 10 MB.");
      return;
    }
    onFileSelect(file);
    e.target.value = "";
  };

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.docx,image/jpeg,image/png,image/webp"
        onChange={handleChange}
        className="hidden"
        disabled={disabled}
        id="file-upload-input"
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={disabled}
        className="p-2 rounded-lg text-gray-500 hover:text-brand-red hover:bg-brand-surface transition-colors disabled:opacity-40"
        title="Attach file (PDF, DOCX, JPG, PNG, WEBP · max 10 MB)"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
        </svg>
      </button>
    </div>
  );
}
export default React.memo(FileUpload);
