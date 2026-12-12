# Bubble Float Left — Hover.css speech bubble effect

Bubble Float Left is a Hover.css speech bubble effect: when a visitor hovers, focuses, or taps the element, a small pointer triangle appears on one side, like a chat bubble. Use it on buttons, links, and cards that need clear feedback without extra JavaScript.

## Markup

```html
<a href='#' class='hvr-bubble-float-left'>Bubble Float Left</a>
```

## CSS

```css
/* Hover.css 2.3.2 by Ian Lunn Design Limited: .hvr-bubble-float-left */
.hvr-bubble-float-left {
  background: #e1e1e1;
  padding: 1em 1.4em;
}

.hvr-bubble-float-left {
  display: inline-block;
  vertical-align: middle;
  transform: perspective(1px) translateZ(0);
  box-shadow: 0 0 1px rgba(0, 0, 0, 0);
  position: relative;
  transition-duration: 0.3s;
  transition-property: transform;
}

.hvr-bubble-float-left:before {
  position: absolute;
  z-index: -1;
  content: '';
  top: calc(50% - 10px);
  left: 0;
  border-style: solid;
  border-width: 10px 10px 10px 0;
  border-color: transparent #e1e1e1 transparent transparent;
  transition-duration: 0.3s;
  transition-property: transform;
}

.hvr-bubble-float-left:hover, .hvr-bubble-float-left:focus, .hvr-bubble-float-left:active {
  transform: translateX(10px);
}

.hvr-bubble-float-left:hover:before, .hvr-bubble-float-left:focus:before, .hvr-bubble-float-left:active:before {
  transform: translateX(-10px);
}
```

## Notes

- The class sets `display: inline-block` and its own `transform` context, so apply it to the clickable element itself.
- Colors are the Hover.css defaults (#2098D1 accent, #e1e1e1 base); swap them for your brand colors.
- The effect also runs on `:focus`, so keyboard users get the same feedback.
- The pointer and the element share #e1e1e1; change both together.