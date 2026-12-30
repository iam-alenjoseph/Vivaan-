import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, ArrowLeft } from 'lucide-react';
import { setPageSEO } from '../lib/seo';

export const NotFoundPage: React.FC = () => {
  setPageSEO('Page Not Found');
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <div className="animate-float-slow mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-orange-100 text-[#FF5E3A]">
        <Compass size={40} />
      </div>
      <span className="font-display text-7xl font-bold text-[#17203A]">404</span>
      <h1 className="mt-2 font-display text-2xl font-bold text-[#17203A]">
        Oops! That toy rolled away
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        The page you’re looking for doesn’t exist or may have been moved.
      </p>
      <div className="mt-7 flex gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-full bg-[#FF5E3A] px-6 py-3 text-sm font-bold text-white shadow-md hover:bg-[#E84824]"
        >
          <ArrowLeft size={16} />
          Back to Home
        </Link>
        <Link
          to="/shop"
          className="rounded-full border border-slate-200 bg-white px-6 py-3 text-sm font-bold text-[#17203A] hover:bg-orange-50"
        >
          Browse All Models
        </Link>
      </div>
    </div>
  );
};
