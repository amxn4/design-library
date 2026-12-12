"use client";

import { OTPInput, OTPInputGroup, OTPInputSlot } from "@/components/ui/otp-input";

const sizes = ["sm", "default", "lg", "xl"] as const;

export default function OTPInputSizes() {
  return (
    <div className="flex flex-col items-center gap-4">
      {sizes.map((size) => (
        <OTPInput
          key={size}
          size={size}
          maxLength={4}
          defaultValue="38"
          aria-label={`Code, ${size} size`}
        >
          <OTPInputGroup>
            {[0, 1, 2, 3].map((index) => (
              <OTPInputSlot key={index} index={index} />
            ))}
          </OTPInputGroup>
        </OTPInput>
      ))}
    </div>
  );
}
