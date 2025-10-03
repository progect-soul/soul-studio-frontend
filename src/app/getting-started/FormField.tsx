import React, { Children, cloneElement, isValidElement } from 'react'; // Import necessary React utilities
import { Label } from "@/components/ui/label";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { HelpCircle } from "lucide-react";

interface FormFieldProps {
  htmlFor: string;
  label: string;
  tooltipContent: string;
  children: React.ReactNode; // To wrap the actual input/select/component
  className?: string; // Optional additional styling for the container div
  labelIcon?: React.ReactNode; // Optional icon next to the label
}

export function FormField({
  htmlFor,
  label,
  tooltipContent,
  children,
  className = "",
  labelIcon,
}: FormFieldProps) {
  return (
    <div className={`space-y-4 ${className}`}>
      <div className="flex items-center">
        <Label htmlFor={htmlFor} className="text-lg font-medium text-gray-300 flex items-center">
           {labelIcon && <span className="mr-2 h-5 w-5 text-gray-400">{labelIcon}</span>}
           {label}
        </Label>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              {/* Wrap Button for Tooltip compatibility if needed */}
              <div>
                 <Button variant="ghost" size="icon" className="h-6 w-6 ml-2 text-gray-400 hover:text-white">
                   <HelpCircle size={14} />
                 </Button>
              </div>
            </TooltipTrigger>
            <TooltipContent className="max-w-xs bg-gray-800 text-gray-200 border-gray-700">
              <p>{tooltipContent}</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
      {/* Clone the child element to inject the id prop */}
      {Children.map(children, (child) => {
        if (isValidElement(child)) {
          // Pass the htmlFor value as the id to the child input/select/component
          return cloneElement(child as React.ReactElement<any>, { id: htmlFor });
        }
        return child;
      })}
    </div>
  );
}