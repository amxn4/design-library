# Border Fade — Hover.css border transition

Border Fade is a Hover.css border transition: when a visitor hovers, focuses, or taps the element, a border or underline draws in around the element. Use it on buttons, links, and cards that need clear feedback without extra JavaScript.

## Markup

```html
<a href='#' class='hvr-border-fade'>Border Fade</a>
```

## CSS

```css
/* Hover.css 2.3.2 by Ian Lunn Design Limited: .hvr-border-fade */
.hvr-border-fade {
  display: inline-block;
  vertical-align: middle;
  transform: perspective(1px) translateZ(0);
  box-shadow: 0 0 1px rgba(0, 0, 0, 0);
  transition-duration: 0.3s;
  transition-property: box-shadow;
  box-shadow: inset 0 0 0 4px #e1e1e1, 0 0 1px rgba(0, 0, 0, 0);
  /* Hack to improve aliasing on mobile/tablet devices */
}

.hvr-border-fade:hover, .hvr-border-fade:focus, .hvr-border-fade:active {
  box-shadow: inset 0 0 0 4px #2098D1, 0 0 1px rgba(0, 0, 0, 0);
  /* Hack to improve aliasing on mobile/tablet devices */
}
```

## Notes

- The class sets `display: inline-block` and its own `transform` context, so apply it to the clickable element itself.
- Colors are the Hover.css defaults (#2098D1 accent, #e1e1e1 base); swap them for your brand colors.
- The effect also runs on `:focus`, so keyboard users get the same feedback.