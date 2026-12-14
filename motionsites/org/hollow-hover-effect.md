# Hollow — Hover.css border transition

Hollow is a Hover.css border transition: when a visitor hovers, focuses, or taps the element, a border or underline draws in around the element. Use it on buttons, links, and cards that need clear feedback without extra JavaScript.

## Markup

```html
<a href='#' class='hvr-hollow'>Hollow</a>
```

## CSS

```css
/* Hover.css 2.3.2 by Ian Lunn Design Limited: .hvr-hollow */
.hvr-hollow {
  display: inline-block;
  vertical-align: middle;
  transform: perspective(1px) translateZ(0);
  box-shadow: 0 0 1px rgba(0, 0, 0, 0);
  transition-duration: 0.3s;
  transition-property: background;
  box-shadow: inset 0 0 0 4px #e1e1e1, 0 0 1px rgba(0, 0, 0, 0);
  /* Hack to improve aliasing on mobile/tablet devices */
}

.hvr-hollow:hover, .hvr-hollow:focus, .hvr-hollow:active {
  background: none;
}
```

## Notes

- The class sets `display: inline-block` and its own `transform` context, so apply it to the clickable element itself.
- Colors are the Hover.css defaults (#2098D1 accent, #e1e1e1 base); swap them for your brand colors.
- The effect also runs on `:focus`, so keyboard users get the same feedback.