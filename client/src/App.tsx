import { useState } from 'react';
import UploadPage from './components/UploadPage';
import ResultsPage from './components/ResultsPage';
import { AnalysisResult } from './types';
import Footer from './components/Footer';
import { hasFirebase } from './lib/firebase';
import { useAuth } from './hooks/useAuth';
import SignInGate from './components/SignInGate';
import { DEMO_MODE } from './config';

function App() {
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);

  const handleAnalysisComplete = (result: AnalysisResult, sid: string) => {
    setAnalysisResult(result);
    setSessionId(sid);
  };

  const handleReset = () => {
    setAnalysisResult(null);
    setSessionId(null);
  };

  const { user } = useAuth();

  if (!DEMO_MODE && hasFirebase && !user) {
    return <SignInGate />;
  }

  return (
    <div className="flex flex-col min-h-screen bg-white relative overflow-hidden">

      {/* Global Pastel Blob Background - extends across entire page */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        {/* Main peach blob - top right */}
        <div
          className="absolute -top-20 -right-20 w-[600px] h-[600px] rounded-full animate-blob"
          style={{
            background: 'radial-gradient(circle, rgba(255,220,210,0.6) 0%, rgba(255,235,225,0.3) 50%, transparent 70%)',
            filter: 'blur(50px)',
          }}
        />
        {/* Secondary pink blob */}
        <div
          className="absolute top-40 right-20 w-[400px] h-[400px] rounded-full animate-blob animation-delay-2000"
          style={{
            background: 'radial-gradient(circle, rgba(255,200,200,0.5) 0%, rgba(255,220,220,0.2) 50%, transparent 70%)',
            filter: 'blur(60px)',
          }}
        />
        {/* Bottom left blob */}
        <div
          className="absolute -bottom-40 -left-40 w-[500px] h-[500px] rounded-full animate-blob animation-delay-4000"
          style={{
            background: 'radial-gradient(circle, rgba(255,230,220,0.5) 0%, rgba(255,240,235,0.2) 50%, transparent 70%)',
            filter: 'blur(60px)',
          }}
        />
        {/* Center accent blob */}
        <div
          className="absolute top-1/2 left-1/3 w-[300px] h-[300px] rounded-full animate-blob animation-delay-2000"
          style={{
            background: 'radial-gradient(circle, rgba(255,210,200,0.3) 0%, transparent 60%)',
            filter: 'blur(40px)',
          }}
        />
      </div>

      {!DEMO_MODE && !hasFirebase && (
        <div className="relative z-10 bg-amber-50/80 backdrop-blur-sm text-amber-700 border-b border-amber-200 py-2 text-center text-sm">
          <strong>Note:</strong> Authentication is not configured for this deployment. Sign-in and scans are disabled.
        </div>
      )}

      {/* Main content */}
      <main className="flex-1 relative z-10">
        {!analysisResult ? (
          <UploadPage onAnalysisComplete={handleAnalysisComplete} />
        ) : (
          <ResultsPage
            result={analysisResult}
            sessionId={sessionId!}
            onReset={handleReset}
          />
        )}
      </main>

      {/* Footer */}
      <div className="relative z-10">
        <Footer />
      </div>
    </div>
  );
}

export default App;
