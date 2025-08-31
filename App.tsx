import React, { useState, useCallback, useEffect } from 'react';
import { Header } from './components/Header';
import { FileUpload } from './components/FileUpload';
import { ResultsDisplay } from './components/ResultsDisplay';
import { LoadingSpinner } from './components/LoadingSpinner';
import { Course } from './types';
import { GRADE_POINTS } from './constants';
import { extractDataFromImage } from './services/geminiService';

const App: React.FC = () => {
  const [courses, setCourses] = useState<Course[] | null>(null);
  const [cgpa, setCgpa] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [loadingMessage, setLoadingMessage] = useState('Analyzing your results...');

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isLoading) {
      const messages = [
        "Scanning document...",
        "Identifying course data...",
        "Extracting grades and credits...",
        "Finalizing analysis...",
      ];
      let messageIndex = 0;
      setLoadingMessage(messages[messageIndex]);
      interval = setInterval(() => {
        messageIndex = (messageIndex + 1) % messages.length;
        setLoadingMessage(messages[messageIndex]);
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [isLoading]);

  const calculateCGPA = useCallback((coursesData: Course[]) => {
    let totalQualityPoints = 0;
    let totalCredits = 0;

    coursesData.forEach(course => {
      const grade = course.grade.toUpperCase();
      const credits = Number(course.credits);
      const gradePoint = GRADE_POINTS[grade];

      if (!isNaN(credits) && gradePoint !== undefined && gradePoint > 0) {
        totalQualityPoints += credits * gradePoint;
        totalCredits += credits;
      }
    });

    if (totalCredits === 0) {
      return 0;
    }
    
    const finalCgpa = totalQualityPoints / totalCredits;
    return parseFloat(finalCgpa.toFixed(2));
  }, []);
  
  const handleFileSelect = useCallback(async (file: File) => {
    setIsLoading(true);
    setError(null);
    setCourses(null);
    setCgpa(null);
    setFileName(file.name);

    try {
      const base64String = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.readAsDataURL(file);
          reader.onload = () => resolve((reader.result as string).split(',')[1]);
          reader.onerror = error => reject(error);
      });

      if (!base64String) {
          throw new Error("Could not read the file.");
      }

      const extractedCourses = await extractDataFromImage(base64String, file.type);
      
      if (extractedCourses.length === 0) {
          throw new Error("We couldn't find any courses in the image. Please try a clearer screenshot.");
      }

      const calculatedCgpa = calculateCGPA(extractedCourses);
      
      setCourses(extractedCourses);
      setCgpa(calculatedCgpa);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "An unknown error occurred.";
      setError(errorMessage);
    } finally {
        setIsLoading(false);
    }
  }, [calculateCGPA]);

  const handleReset = () => {
    setCourses(null);
    setCgpa(null);
    setError(null);
    setFileName(null);
  };

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="text-center p-8">
          <LoadingSpinner />
          <p className="mt-4 text-lg text-slate-300 transition-all duration-300">{loadingMessage}</p>
        </div>
      );
    }
    if (error) {
      return (
        <div className="text-center p-8 bg-red-900/20 border border-red-500/30 rounded-lg">
          <h3 className="text-xl font-semibold text-red-300">Analysis Failed</h3>
          <p className="mt-2 text-red-400">{error}</p>
          <button
            onClick={handleReset}
            className="mt-6 px-6 py-2 bg-red-600 text-white font-semibold rounded-md hover:bg-red-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 dark:focus:ring-offset-slate-900"
          >
            Try Again
          </button>
        </div>
      );
    }
    if (courses && cgpa !== null) {
      return <ResultsDisplay courses={courses} cgpa={cgpa} fileName={fileName} onReset={handleReset} />;
    }
    return <FileUpload onFileSelect={handleFileSelect} isLoading={isLoading} />;
  };

  return (
    <div className="min-h-screen w-full bg-slate-900 text-slate-100 flex flex-col items-center justify-center p-4 font-sans selection:bg-purple-500/30">
        <div className="w-full max-w-3xl space-y-8">
            <Header />
            <main className="bg-slate-800/50 backdrop-blur-sm rounded-2xl shadow-2xl shadow-black/20 border border-slate-700 p-6 md:p-8 min-h-[300px] flex items-center justify-center">
                {renderContent()}
            </main>
        </div>
        <footer className="text-center py-6 text-sm text-slate-500">
            <p>&copy; {new Date().getFullYear()} A.C.E. All rights reserved.</p>
            <p className="mt-1">For estimation purposes only. Always verify with your official transcript.</p>
        </footer>
    </div>
  );
};

export default App;