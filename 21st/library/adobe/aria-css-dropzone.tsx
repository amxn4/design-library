/*
Copyright Adobe. Licensed under the Apache License, Version 2.0. https://github.com/adobe/react-spectrum/blob/main/LICENSE
*/
'use client';
import "./aria-css-dropzone-utils/review-theme.css";

import {type DropZoneProps, DropZone as RACDropZone, Text} from 'react-aria-components/DropZone';
import "./aria-css-dropzone-utils/components-ui-DropZone.css";

export function DropZone(props: DropZoneProps) {
  return <RACDropZone {...props} />;
}

export {Text};

export default DropZone;
