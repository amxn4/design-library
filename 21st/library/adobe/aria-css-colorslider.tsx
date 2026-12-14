/*
Copyright Adobe. Licensed under the Apache License, Version 2.0. https://github.com/adobe/react-spectrum/blob/main/LICENSE
*/
'use client';
import "./aria-css-colorslider-utils/review-theme.css";

import {
  ColorSlider as AriaColorSlider,
  type ColorSliderProps as AriaColorSliderProps,
  SliderOutput,
  SliderTrack
} from 'react-aria-components/ColorSlider';
import {Label} from "./aria-css-colorslider-utils/components-ui-Form";
import {ColorThumb} from "./aria-css-colorslider-utils/components-ui-ColorThumb";
import "./aria-css-colorslider-utils/components-ui-ColorSlider.css";

export interface ColorSliderProps extends AriaColorSliderProps {
  label?: string;
}

export function ColorSlider({label, ...props}: ColorSliderProps) {
  return (
    <AriaColorSlider {...props}>
      <Label>{label}</Label>
      <SliderOutput />
      <SliderTrack
        style={({defaultStyle}) => ({
          background: `${defaultStyle.background},
            repeating-conic-gradient(#CCC 0% 25%, white 0% 50%) 50% / 16px 16px`
        })}>
        <ColorThumb />
      </SliderTrack>
    </AriaColorSlider>
  );
}

export default ColorSlider;
