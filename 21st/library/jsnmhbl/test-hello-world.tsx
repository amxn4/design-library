import * as React from "react";

export interface HelloProps {
  message?: string;
}

export default function Hello({ message = "Hello" }: HelloProps) {
  return <div className="p-4 text-sm">{message}, world!</div>;
}
