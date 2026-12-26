import React, { useState, useRef } from "react";
import axios from "axios";
import ProgressiveLoader from "./ProgressiveLoader";
import CameraIcon from "./CameraIcon";
import { AnalysisResult } from "../types";
import { getIdToken, hasFirebase } from '../lib/firebase';
import Navbar from './Navbar';
import DemoNotice from './DemoNotice';
import { API_ORIGIN, DEMO_MODE } from '../config';
import { DEMO_STEP_DURATIONS_MS, DEMO_TOTAL_MS, getSampleReport } from '../demo/sampleReport';

interface UploadPageProps {
  onAnalysisComplete: (result: AnalysisResult, sessionId: string) => void;
}

const UploadPage: React.FC<UploadPageProps> = ({ onAnalysisComplete }) => {
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (selectedFiles: FileList | null) => {
    if (!selectedFiles) return;
    const fileArray = Array.from(selectedFiles);
    const valid: File[] = [];
    const previewList: string[] = [];
    const errors: string[] = [];

    fileArray.forEach((file) => {
      if (!file.type.match("image/(jpeg|jpg|png)")) {
        errors.push(`${file.name}: Only JPG, JPEG, PNG allowed`);
        return;
      }
      if (file.size > 8 * 1024 * 1024) {
        errors.push(`${file.name}: Max size 8MB`);
        return;
      }
      valid.push(file);
      previewList.push(URL.createObjectURL(file));
    });

    const combinedFiles = [...files, ...valid];
    const combinedPreview = [...previews, ...previewList];

    if (combinedFiles.length > 3) {
      setFiles(combinedFiles.slice(0, 3));
      setPreviews(combinedPreview.slice(0, 3));
      setError("Maximum 3 images allowed.");
    } else {
      setFiles(combinedFiles);
      setPreviews(combinedPreview);
      setError(errors.join("; "));
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFileSelect(e.dataTransfer.files);
  };

  const handleSubmit = async () => {
    if (DEMO_MODE) {
      // Nothing leaves the browser: play the steps, then show the fixed sample report.
      setError("");
      setProgress("Demo: replaying the steps. Your photo is not sent or analysed.");
      setIsLoading(true);
      window.scrollTo({ top: 0 });
      setTimeout(() => onAnalysisComplete(getSampleReport(previews), "demo"), DEMO_TOTAL_MS);
      return;
    }

    try {
      await axios.get(`${API_ORIGIN}/api/health`, { timeout: 5000 });
    } catch (e) {
      console.warn('Health check failed:', e instanceof Error ? e.message : e);
    }

    if (!hasFirebase) {
      setError('Please sign in to use scans.');
      return;
    }

    const earlyToken = await getIdToken();
    if (!earlyToken) {
      setError('Please sign in to use scans.');
      return;
    }

    if (files.length === 0) {
      setError("Please select at least one image");
      return;
    }

    setIsLoading(true);
    setProgress("Uploading images...");
    setError("");

    const formData = new FormData();
    files.forEach((file) => formData.append("images", file));

    try {
      setProgress("Analyzing images...");
      const { data } = await axios.post(
        `${API_ORIGIN}/api/analyze`,
        formData,
        {
          headers: { "Content-Type": "multipart/form-data", ...(earlyToken ? { Authorization: `Bearer ${earlyToken}` } : {}) },
          timeout: 120000,
        }
      );
      setProgress("Analysis complete!");
      setTimeout(() => {
        onAnalysisComplete(data.analysis, data.sessionId);
      }, 500);
    } catch (err: any) {
      const msg = err.response?.data?.error || "Analysis failed. Try again.";
      setError(msg);
      setIsLoading(false);
      setProgress("");
    }
  };

  const removeFile = (i: number) => {
    setFiles(files.filter((_, x) => x !== i));
    setPreviews(previews.filter((_, x) => x !== i));
  };

  // The demo report is fixed, so visitors can open it without having a photo ready.
  const canSubmit = DEMO_MODE || files.length > 0;

  // Feature highlights
  const features = [
    {
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
      ),
      title: "Authenticity signals",
      desc: "Stitching, logo placement and tags"
    },
    {
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      title: "Price range",
      desc: "A low, middle and high estimate"
    },
    {
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      ),
      title: "One report",
      desc: "Brand, era, condition and rarity"
    },
    {
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
      ),
      title: DEMO_MODE ? "Photos stay here" : "Signed-in scans",
      desc: DEMO_MODE ? "The demo never uploads your images" : "Each scan is tied to your account"
    }
  ];

  return (
    <div className="min-h-screen w-full bg-transparent relative">
      {/* Navbar */}
      <Navbar />

      {/* Content */}
      <div className="relative z-10 pt-24 pb-16 px-4">
        <div className="max-w-4xl mx-auto">

          {/* Hero Section */}
          <div className="text-center mb-12 animate-fadeIn">
            {/* Open for projects indicator */}
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-gray-50 rounded-full mb-6 border border-gray-100">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              <span className="text-sm text-gray-600 font-medium">{DEMO_MODE ? "Demo with sample results" : "Open for scans"}</span>
            </div>

            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 tracking-tight leading-tight">
              Check the details.<br />
              <span className="text-gray-400">Estimate value.</span>
            </h1>
            <p className="text-lg md:text-xl text-gray-500 max-w-2xl mx-auto animate-slideUp">
              Upload photos of a branded or vintage garment and get a report on its stitching, logo, tags, era and price range.
            </p>
          </div>

          {DEMO_MODE && (
            <DemoNotice className="mb-6">
              <strong>Demo: live AI is turned off.</strong> Any photo you add, or none, gives the same sample report, not an
              analysis of your item. Your photos stay in your browser and are not uploaded.
            </DemoNotice>
          )}

          {/* Main Upload Card */}
          <div
            className="bg-white/80 backdrop-blur-sm rounded-3xl border border-gray-200 p-5 md:p-12
              shadow-xl shadow-gray-100/50 animate-fadeIn"
            style={{ animationDelay: '0.2s' }}
          >
            {!isLoading ? (
              <>
                {/* Upload Box */}
                <div
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`
                    cursor-pointer rounded-2xl border-2 border-dashed
                    transition-all duration-300 ease-out p-6 md:p-12 text-center
                    flex flex-col items-center justify-center group
                    ${isDragging
                      ? "border-orange-400 bg-orange-50 scale-[0.99]"
                      : "border-gray-200 bg-gray-50/50 hover:border-gray-300 hover:bg-gray-50"
                    }
                  `}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      handleFileSelect(e.target.files);
                      e.target.value = ""; // allow picking the same file again
                    }}
                  />

                  <div className="mb-6 p-4 rounded-full bg-white shadow-sm group-hover:shadow-md transition-shadow">
                    <CameraIcon />
                  </div>

                  <p className="text-xl font-semibold text-gray-800 mb-2">
                    Drag & drop images or click to browse
                  </p>
                  <p className="text-gray-400 text-sm">
                    Upload 1–3 images (JPG, PNG, max 8MB)
                  </p>
                </div>

                {/* Previews */}
                {previews.length > 0 && (
                  <div className="mt-8 animate-fadeIn">
                    <p className="text-gray-500 text-sm mb-4">
                      Selected images: {files.length}/3
                    </p>
                    <div className="grid grid-cols-3 gap-4">
                      {previews.map((src, i) => (
                        <div key={i} className="relative group rounded-xl overflow-hidden border border-gray-200">
                          <img src={src} alt={`Selected photo ${i + 1}`} className="w-full h-32 object-cover" />
                          <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity" />
                          <button
                            onClick={() => removeFile(i)}
                            aria-label={`Remove photo ${i + 1}`}
                            className="absolute top-2 right-2 bg-red-500 text-white rounded-full 
                              w-7 h-7 flex items-center justify-center md:opacity-0 focus:opacity-100
                              group-hover:opacity-100 transition-all hover:bg-red-600"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Errors */}
                {error && (
                  <div className="mt-6 p-4 bg-red-50 border border-red-100 rounded-xl text-red-600">
                    {error}
                  </div>
                )}

                {/* Submit Button - Dark pill style */}
                <div className="flex justify-center mt-8 gap-4">
                  <button
                    onClick={handleSubmit}
                    disabled={!canSubmit}
                    className={`
                      group relative px-8 py-4 rounded-full font-semibold text-lg
                      inline-flex items-center gap-3 justify-center
                      transition-all duration-300 ease-out
                      ${!canSubmit
                        ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                        : "bg-gray-900 text-white hover:bg-gray-800 hover:shadow-xl hover:shadow-gray-900/20 hover:scale-[1.02] active:scale-[0.98]"
                      }
                    `}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                      <polygon points="5 3 19 12 5 21 5 3" />
                    </svg>
                    {DEMO_MODE ? "See sample report" : "Analyze Authenticity"}
                  </button>
                </div>

                {/* Disclaimer */}
                {!DEMO_MODE && <div className="mt-8 bg-amber-50 border border-amber-100 rounded-xl p-4">
                  <p className="text-amber-700 text-sm leading-relaxed text-center">
                    <strong>Disclaimer:</strong> This is an automated estimator —
                    not a legal authenticity certificate. For high-value items, consult an expert.
                  </p>
                </div>}
              </>
            ) : (
              <ProgressiveLoader
                active={isLoading}
                message={progress}
                durationsMs={DEMO_MODE ? DEMO_STEP_DURATIONS_MS : undefined}
                subtitle={DEMO_MODE ? "Sample run. The real analysis could take a minute or more." : undefined}
                steps={[
                  "Uploading images",
                  "Analyzing images",
                  "Checking authenticity",
                  "Estimating price",
                  "Finalizing results",
                ]}
              />
            )}
          </div>

          {/* Feature Highlights */}
          <div
            className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-6 animate-fadeIn"
            style={{ animationDelay: '0.4s' }}
          >
            {features.map((feature, i) => (
              <div
                key={i}
                className="p-6 rounded-2xl bg-white border border-gray-100 
                  hover:border-gray-200 hover:shadow-lg hover:shadow-gray-100/50 
                  transition-all duration-300 group cursor-default"
              >
                <div className="text-gray-400 mb-4 group-hover:text-orange-400 group-hover:scale-110 transition-all">
                  {feature.icon}
                </div>
                <h3 className="text-gray-800 font-semibold mb-1">{feature.title}</h3>
                <p className="text-gray-400 text-sm">{feature.desc}</p>
              </div>
            ))}
          </div>

        </div>
      </div>
    </div>
  );
};

export default UploadPage;
