"use client";

import { useEffect, useRef, useState } from "react";

interface CalendlyWidgetProps {
  calendlyLink: string;
  height?: string;
  width?: string;
  className?: string;
}

declare global {
  interface Window {
    Calendly: {
      initInlineWidget: (options: {
        url: string;
        parentElement: HTMLElement;
        prefill?: any;
        utm?: any;
      }) => void;
    };
  }
}

export default function CalendlyWidget({ 
  calendlyLink, 
  height = "600px", 
  width = "100%",
  className = ""
}: CalendlyWidgetProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const calendlyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Load Calendly script if not already loaded
    if (!window.Calendly) {
      const script = document.createElement('script');
      script.src = 'https://assets.calendly.com/assets/external/widget.js';
      script.async = true;
      script.onload = () => {
        setIsLoaded(true);
      };
      document.head.appendChild(script);
    } else {
      setIsLoaded(true);
    }

    // Cleanup function
    return () => {
      // Remove Calendly widget when component unmounts
      if (calendlyRef.current) {
        calendlyRef.current.innerHTML = '';
      }
    };
  }, []);

  useEffect(() => {
    if (isLoaded && calendlyLink && calendlyRef.current) {
      // Clear previous widget
      calendlyRef.current.innerHTML = '';
      
      // Initialize Calendly widget
      window.Calendly.initInlineWidget({
        url: calendlyLink,
        parentElement: calendlyRef.current,
        prefill: {},
        utm: {}
      });
    }
  }, [isLoaded, calendlyLink]);

  if (!calendlyLink) {
    return (
      <div className={`flex items-center justify-center bg-gray-100 rounded-lg ${className}`} style={{ height, width }}>
        <p className="text-gray-500">No Calendly link provided</p>
      </div>
    );
  }

  return (
    <div 
      ref={calendlyRef}
      className={`calendly-inline-widget ${className}`}
      style={{ 
        minWidth: '320px', 
        height, 
        width 
      }}
      data-url={calendlyLink}
    >
      {!isLoaded && (
        <div className="flex items-center justify-center h-full">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primaryColor"></div>
        </div>
      )}
    </div>
  );
}
