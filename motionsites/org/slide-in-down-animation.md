# Slide In Down — Animate.css animation

Slide In Down is an Animate.css sliding entrance: the element slides in from one edge. Add two classes to any element and it plays once; no JavaScript is needed unless you want to replay it.

## Markup

```html
<div class='animate__animated animate__slideInDown'>Hello</div>
```

## Replay on demand

```js
function replay(node) {
  node.classList.remove('animate__animated', 'animate__slideInDown');
  void node.offsetWidth;
  node.classList.add('animate__animated', 'animate__slideInDown');
}
```

## CSS

```css
/* animate.css 4.1.1, MIT License, Copyright (c) 2020 Animate.css: .animate__slideInDown */
:root {
  --animate-duration: 1s;
  --animate-delay: 1s;
  --animate-repeat: 1;
}

.animate__animated {
  animation-duration: 1s;
  animation-duration: var(--animate-duration);
  animation-fill-mode: both;
}

@media print, (prefers-reduced-motion: reduce) {
  .animate__animated {
    animation-duration: 1ms !important;
    transition-duration: 1ms !important;
    animation-iteration-count: 1 !important;
  }

  .animate__animated[class*='Out'] {
    opacity: 0;
  }
}

@keyframes slideInDown {
  from {
    transform: translate3d(0, -100%, 0);
    visibility: visible;
  }

  to {
    transform: translate3d(0, 0, 0);
  }
}

.animate__slideInDown {
  animation-name: slideInDown;
}
```

## Notes

- Change the speed with `--animate-duration` (default 1s) on the element or on `:root`.
- Users who prefer reduced motion get a near-instant version from the media query above.
- Exit animations leave the element invisible; remove it or restore it after `animationend`.