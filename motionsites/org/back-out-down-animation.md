# Back Out Down — Animate.css animation

Back Out Down is an Animate.css back exit: the element shrinks back and leaves toward the edge of the viewport. Add two classes to any element and it plays once; no JavaScript is needed unless you want to replay it.

## Markup

```html
<div class='animate__animated animate__backOutDown'>Hello</div>
```

## Replay on demand

```js
function replay(node) {
  node.classList.remove('animate__animated', 'animate__backOutDown');
  void node.offsetWidth;
  node.classList.add('animate__animated', 'animate__backOutDown');
}
```

## CSS

```css
/* animate.css 4.1.1, MIT License, Copyright (c) 2020 Animate.css: .animate__backOutDown */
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

@keyframes backOutDown {
  0% {
    transform: scale(1);
    opacity: 1;
  }

  20% {
    transform: translateY(0px) scale(0.7);
    opacity: 0.7;
  }

  100% {
    transform: translateY(700px) scale(0.7);
    opacity: 0.7;
  }
}

.animate__backOutDown {
  animation-name: backOutDown;
}
```

## Notes

- Change the speed with `--animate-duration` (default 1s) on the element or on `:root`.
- Users who prefer reduced motion get a near-instant version from the media query above.
- Exit animations leave the element invisible; remove it or restore it after `animationend`.