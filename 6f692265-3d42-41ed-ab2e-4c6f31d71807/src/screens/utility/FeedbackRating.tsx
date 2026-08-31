import React, { useState } from 'react';
import { ArrowLeft, Star } from 'lucide-react';
import { Button } from '../../components/ds/Button';
export function FeedbackRating() {
  const [rating, setRating] = useState(0);
  return (
    <div className="w-full h-full bg-white flex flex-col">
      {/* Header */}
      <div className="px-6 pt-14 pb-4 flex items-center bg-white z-10">
        <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100 text-slate-600 mr-4">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-lg font-bold text-brand-dark">Rate App</h1>
      </div>

      <div className="flex-1 overflow-y-auto hide-scrollbar px-6 pt-6 pb-24 flex flex-col items-center">
        <h2 className="text-2xl font-bold text-brand-dark mb-2 text-center">
          Enjoying MediTrust?
        </h2>
        <p className="text-sm text-slate-500 text-center mb-8 px-4">
          Your feedback helps us improve our AI models and provide better care.
        </p>

        <div className="flex space-x-2 mb-10">
          {[1, 2, 3, 4, 5].map((star) =>
          <button
            key={star}
            onClick={() => setRating(star)}
            className="p-2 transition-transform hover:scale-110">
            
              <Star
              size={40}
              className={
              star <= rating ?
              'text-amber-400 fill-amber-400' :
              'text-slate-200'
              }
              strokeWidth={1} />
            
            </button>
          )}
        </div>

        <div className="w-full mb-8">
          <label className="block text-sm font-bold text-brand-dark mb-2">
            Tell us more (Optional)
          </label>
          <textarea
            className="w-full bg-brand-surfaceDark border border-slate-200 rounded-xl p-4 text-sm text-brand-dark focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue h-32 resize-none"
            placeholder="What do you like? What could be better?">
          </textarea>
        </div>

        <Button fullWidth size="lg" disabled={rating === 0}>
          Submit Feedback
        </Button>
      </div>
    </div>);

}