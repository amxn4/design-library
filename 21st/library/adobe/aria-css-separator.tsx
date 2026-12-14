/*
Copyright Adobe. Licensed under the Apache License, Version 2.0. https://github.com/adobe/react-spectrum/blob/main/LICENSE
*/
'use client';
import "./aria-css-separator-utils/review-theme.css";

import {Separator as RACSeparator, type SeparatorProps} from 'react-aria-components/Separator';
import React from 'react';
import "./aria-css-separator-utils/components-ui-Separator.css";

export function Separator(props: SeparatorProps) {
  return <RACSeparator {...props} />;
}

export default Separator;
