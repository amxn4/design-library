/*
Copyright Adobe. Licensed under the Apache License, Version 2.0. https://github.com/adobe/react-spectrum/blob/main/LICENSE
*/
'use client';
import "./aria-css-colorswatchpicker-utils/review-theme.css";

import {
  ColorSwatchPicker as AriaColorSwatchPicker,
  ColorSwatchPickerItem as AriaColorSwatchPickerItem,
  type ColorSwatchPickerItemProps,
  type ColorSwatchPickerProps
} from 'react-aria-components/ColorSwatchPicker';
import {ColorSwatch} from "./aria-css-colorswatchpicker-utils/components-ui-ColorSwatch";
import "./aria-css-colorswatchpicker-utils/components-ui-ColorSwatchPicker.css";

export function ColorSwatchPicker({children, ...props}: ColorSwatchPickerProps) {
  return <AriaColorSwatchPicker {...props}>{children}</AriaColorSwatchPicker>;
}

export function ColorSwatchPickerItem(props: ColorSwatchPickerItemProps) {
  return (
    <AriaColorSwatchPickerItem {...props}>
      <ColorSwatch />
    </AriaColorSwatchPickerItem>
  );
}

export default ColorSwatchPicker;
