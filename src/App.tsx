import { useState, useCallback, useEffect } from "react";
import { useDropzone } from "react-dropzone";
import Tesseract from "tesseract.js";
import "./App.css";

function App() {
  const [image, setImage] = useState<string | null>(null);
  const [text, setText] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      setImage(URL.createObjectURL(file));
      setText("");
      setProgress(0);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [] },
    multiple: false,
  });

  const handleOcr = async () => {
    if (!image) return;
    setLoading(true);
    setText("");
    setProgress(0);

    const result = await Tesseract.recognize(image, "eng", {
      logger: (m) => {
        if (m.status === "recognizing text") {
          setProgress(Math.round(m.progress * 100));
        }
      },
    });

    setText(result.data.text);
    setLoading(false);
  };

  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      if (e.clipboardData) {
        const items = e.clipboardData.items;
        for (let i = 0; i < items.length; i++) {
          if (items[i].type.startsWith("image/")) {
            const file = items[i].getAsFile();
            if (file) {
              setImage(URL.createObjectURL(file));
              setText("");
              setProgress(0);
            }
          }
        }
      }
    };

    window.addEventListener("paste", handlePaste);
    return () => {
      window.removeEventListener("paste", handlePaste);
    };
  }, []);

  return (
    <div className="app-container">
      <h1 className="app-title">Anthem OCR</h1>

      <div
        {...getRootProps()}
        className={`dropzone ${isDragActive ? "active" : ""}`}
      >
        <input {...getInputProps()} />
        <p>
          {isDragActive
            ? "Release to upload"
            : "Drag & drop, click to upload, or paste an image"}
        </p>
      </div>

      {image && (
        <div className="preview">
          <img src={image} alt="preview" />
        </div>
      )}

      <button
        onClick={handleOcr}
        disabled={loading || !image}
        className="ocr-button"
      >
        {loading ? "Processing..." : "Extract Text"}
      </button>

      {loading && <p className="progress">Progress: {progress}%</p>}

      {text && (
        <div className="result">
          <h2>Extracted Text</h2>
          <pre>{text}</pre>
        </div>
      )}
    </div>
  );
}

export default App;
