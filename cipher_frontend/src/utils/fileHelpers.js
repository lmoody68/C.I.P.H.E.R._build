// C.I.P.H.E.R. v3.0 — File Processing Utilities

export const ACCEPTED_RESUME_TYPES = '.pdf,.docx,.doc,.txt,.rtf';
export const ACCEPTED_JD_TYPES = '.pdf,.docx,.doc,.txt,.rtf';
export const MAX_RESUME_SIZE_MB = 10;
export const MAX_JD_SIZE_MB = 5;

export const fileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const arrayBuffer = reader.result;
      const bytes = new Uint8Array(arrayBuffer);
      let binary = '';
      for (let i = 0; i < bytes.length; i++) {
        binary += String.fromCharCode(bytes[i]);
      }
      resolve(btoa(binary));
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsArrayBuffer(file);
  });
};

export const getFileExtension = (filename) => {
  return filename.split('.').pop().toLowerCase();
};

export const validateResumeFile = (file) => {
  const ext = getFileExtension(file.name);
  const validExts = ['pdf', 'docx', 'doc', 'txt', 'rtf'];
  if (!validExts.includes(ext)) {
    return { valid: false, error: `Invalid file type .${ext}. Accepted: PDF, DOCX, DOC, TXT, RTF` };
  }
  if (file.size > MAX_RESUME_SIZE_MB * 1024 * 1024) {
    return { valid: false, error: `File exceeds ${MAX_RESUME_SIZE_MB}MB limit` };
  }
  return { valid: true, error: null };
};

export const validateJobDescriptionFile = (file) => {
  const ext = getFileExtension(file.name);
  const validExts = ['pdf', 'docx', 'doc', 'txt', 'rtf'];
  if (!validExts.includes(ext)) {
    return { valid: false, error: `Invalid file type .${ext}. Accepted: PDF, DOCX, DOC, TXT, RTF` };
  }
  if (file.size > MAX_JD_SIZE_MB * 1024 * 1024) {
    return { valid: false, error: `File exceeds ${MAX_JD_SIZE_MB}MB limit` };
  }
  return { valid: true, error: null };
};
