# Overline From Center — Hover.css border transition

Overline From Center is a Hover.css border transition: when a visitor hovers, focuses, or taps the element, a border or underline draws in around the element. Use it on buttons, links, and cards that need clear feedback without extra JavaScript.

## Markup

```html
<a href='#' class='hvr-overline-from-center'>Overline From Center</a>
```

## CSS

```css
/* Hover.css 2.3.2 by Ian Lunn Design Limited: .hvr-overline-from-center */
.hvr-overline-from-center {
  display: inline-block;
  vertical-align: middle;
  transform: perspective(1px) translateZ(0);
  box-shadow: 0 0 1px rgba(0, 0, 0, 0);
  position: relative;
  overflow: hidden;
}

.hvr-overline-from-center:before {
  content: "";
  position: absolute;
  z-index: -1;
  left: 51%;
  right: 51%;
  top: 0;
  background: #2098D1;
  height: 4px;
  transition-property: left, right;
  transition-duration: 0.3s;
  transition-timing-function: ease-out;
}

.hvr-overline-from-center:hover:before, .hvr-overline-from-center:focus:before, .hvr-overline-from-center:active:before {
  left: 0;
  right: 0;
}
```

## Notes

- The class sets `display: inline-block` and its own `transform` context, so apply it to the clickable element itself.
- Colors are the Hover.css defaults (#2098D1 accent, #e1e1e1 base); swap them for your brand colors.
- The effect also runs on `:focus`, so keyboard users get the same feedback.