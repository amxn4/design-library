# Ripple Out — Hover.css border transition

Ripple Out is a Hover.css border transition: when a visitor hovers, focuses, or taps the element, a border or underline draws in around the element. Use it on buttons, links, and cards that need clear feedback without extra JavaScript.

## Markup

```html
<a href='#' class='hvr-ripple-out'>Ripple Out</a>
```

## CSS

```css
/* Hover.css 2.3.2 by Ian Lunn Design Limited: .hvr-ripple-out */
@keyframes hvr-ripple-out {
  100% {
    top: -12px;
    right: -12px;
    bottom: -12px;
    left: -12px;
    opacity: 0;
  }
}

.hvr-ripple-out {
  display: inline-block;
  vertical-align: middle;
  transform: perspective(1px) translateZ(0);
  box-shadow: 0 0 1px rgba(0, 0, 0, 0);
  position: relative;
}

.hvr-ripple-out:before {
  content: '';
  position: absolute;
  border: #e1e1e1 solid 6px;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  animation-duration: 1s;
}

.hvr-ripple-out:hover:before, .hvr-ripple-out:focus:before, .hvr-ripple-out:active:before {
  animation-name: hvr-ripple-out;
}
```

## Notes

- The class sets `display: inline-block` and its own `transform` context, so apply it to the clickable element itself.
- Colors are the Hover.css defaults (#2098D1 accent, #e1e1e1 base); swap them for your brand colors.
- The effect also runs on `:focus`, so keyboard users get the same feedback.