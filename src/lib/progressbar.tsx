"use client";
import React from "react";
import { Next13ProgressBar } from "next13-progressbar";
const Progressbar = ({ children }: { children: React.ReactNode }) => {
  // console.log(theme)

  return (
    <>
      {children}
      <Next13ProgressBar
        height="2px"
        color={"#d8d8d8"}
        options={{ showSpinner: false }}
        showOnShallow
      />
    </>
  );
};

export default Progressbar;
