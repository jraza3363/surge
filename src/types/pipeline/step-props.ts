import { FileData } from "@/interfaces/props";
import React, { SetStateAction } from "react";

export type StepProps = {
  handleClick?: (
    e: React.MouseEvent<HTMLButtonElement>,
    data?: object | undefined,
    fileData?: FileData[] | []
  ) => void;
  handleBackClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  isAdding?: boolean;
  setIsAdding?: React.Dispatch<SetStateAction<boolean>>;
};

type Step = {
  component: React.ComponentType<StepProps>; // Type for a React component
};

export type StepRendererProps = {
  step: Step;
};
