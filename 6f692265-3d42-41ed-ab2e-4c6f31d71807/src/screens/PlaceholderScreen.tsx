import React from 'react';
export const PlaceholderScreen = ({ name }: {name: string;}) =>
<div className="w-full h-full bg-white flex items-center justify-center p-6 text-center">
    <div className="text-slate-400 border-2 border-dashed border-slate-200 rounded-2xl p-8 w-full">
      <p className="font-medium text-lg mb-2">{name}</p>
      <p className="text-sm">Coming soon</p>
    </div>
  </div>;