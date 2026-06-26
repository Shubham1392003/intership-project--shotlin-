"use client";

import React from "react";

export default function SpaceBackground() {
  return (
    <div className="fixed inset-0 w-full h-full -z-10 pointer-events-none overflow-hidden bg-black">
      {/* Dark clinical background image */}
      <div
        className="absolute inset-0 bg-center bg-cover bg-no-repeat opacity-[0.38]"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1920&q=90&auto=format&fit=crop')`,
        }}
      />
      {/* Dark gradients overlays */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/90 to-black" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-transparent to-black/70" />
      
      {/* Premium ambient glow */}
      <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] rounded-full bg-blue-500/10 blur-[130px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-500/5 blur-[110px]" />
    </div>
  );
}

