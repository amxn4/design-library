/*
Copyright Adobe. Licensed under the Apache License, Version 2.0. https://github.com/adobe/react-spectrum/blob/main/LICENSE
*/
'use client';
import "./aria-css-colorpicker-utils/review-theme.css";

import {Button} from 'react-aria-components/Button';
import {
  ColorPicker as AriaColorPicker,
  type ColorPickerProps as AriaColorPickerProps
} from 'react-aria-components/ColorPicker';
import {DialogTrigger} from "./aria-css-colorpicker-utils/components-ui-Dialog";
import {ColorSwatch} from "./aria-css-colorpicker-utils/components-ui-ColorSwatch";
import {ColorSlider} from "./aria-css-colorpicker-utils/components-ui-ColorSlider";
import {ColorArea} from "./aria-css-colorpicker-utils/components-ui-ColorArea";
import {ColorField} from "./aria-css-colorpicker-utils/components-ui-ColorField";
import {Popover} from "./aria-css-colorpicker-utils/components-ui-Popover";
import "./aria-css-colorpicker-utils/components-ui-ColorPicker.css";

export interface ColorPickerProps extends Omit<AriaColorPickerProps, 'children'> {
  label?: string;
  children?: React.ReactNode;
}

export function ColorPicker({label, children, ...props}: ColorPickerProps) {
  return (
    <AriaColorPicker {...props}>
      <DialogTrigger>
        <Button className="color-picker">
          <ColorSwatch />
          <span>{label}</span>
        </Button>
        <Popover hideArrow placement="bottom start" className="color-picker-dialog">
          {children || (
            <>
              <ColorArea colorSpace="hsb" xChannel="saturation" yChannel="brightness" />
              <ColorSlider colorSpace="hsb" channel="hue" />
              <ColorField label="Hex" />
            </>
          )}
        </Popover>
      </DialogTrigger>
    </AriaColorPicker>
  );
}

export default ColorPicker;
