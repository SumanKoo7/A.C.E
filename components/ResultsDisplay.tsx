import React from 'react';
import { Course } from '../types';

interface ResultsDisplayProps {
  courses: Course[];
  cgpa: number;
  fileName: string | null;
  onReset: () => void;
}

export const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ courses, cgpa, fileName, onReset }) => {
  return (
    <div className="w-full space-y-8 animate-fade-in">
      <div className="bg-gradient-to-br from-purple-600 to-indigo-700 p-6 rounded-xl shadow-lg text-center">
        <p className="text-sm text-indigo-200">
          Your Calculated CGPA from <span className="font-semibold">{fileName}</span>
        </p>
        <p className="text-7xl font-bold text-white my-2">{cgpa.toFixed(2)}</p>
        <p className="text-xs text-indigo-200">(Based on successfully passed courses)</p>
      </div>

      <div className="bg-slate-800/50 rounded-xl shadow-lg border border-slate-700">
        <div className="p-6">
          <h3 className="text-xl font-semibold text-white">Extracted Courses</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm text-left">
            <thead className="bg-slate-700/50">
              <tr>
                <th className="px-6 py-3 font-semibold text-slate-300 uppercase tracking-wider">Course Name</th>
                <th className="px-6 py-3 font-semibold text-slate-300 uppercase tracking-wider text-center">Credits</th>
                <th className="px-6 py-3 font-semibold text-slate-300 uppercase tracking-wider text-center">Grade</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {courses.map((course, index) => (
                <tr key={index} className="hover:bg-slate-700/40">
                  <td className="px-6 py-4 whitespace-nowrap font-medium text-slate-100">{course.courseName}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-slate-300 text-center">{course.credits}</td>
                  <td className="px-6 py-4 whitespace-nowrap font-semibold text-slate-100 text-center">{course.grade}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      
      <div className="text-center">
        <button
          onClick={onReset}
          className="px-8 py-3 bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-bold rounded-lg shadow-md hover:from-purple-600 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:ring-offset-slate-900 transition-all transform hover:scale-105"
        >
          Evaluate Another
        </button>
      </div>
    </div>
  );
};