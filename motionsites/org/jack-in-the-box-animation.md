# Jack In The Box — Animate.css animation

Jack In The Box is an Animate.css special effect: a playful one-off motion for moments that need character. Add two classes to any element and it plays once; no JavaScript is needed unless you want to replay it.

## Markup

```html
<div class='animate__animated animate__jackInTheBox'>Hello</div>
```

## Replay on demand

```js
function replay(node) {
  node.classList.remove('animate__animated', 'animate__jackInTheBox');
  void node.offsetWidth;
  node.classList.add('animate__animated', 'animate__jackInTheBox');
}
```

## CSS

```css
/* animate.css 4.1.1, MIT License, Copyright (c) 2020 Animate.css: .animate__jackInTheBox */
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

@keyframes jackInTheBox {
  from {
    opacity: 0;
    transform: scale(0.1) rotate(30deg);
    transform-origin: center bottom;
  }

  50% {
    transform: rotate(-10deg);
  }

  70% {
    transform: rotate(3deg);
  }

  to {
    opacity: 1;
    transform: scale(1);
  }
}

.animate__jackInTheBox {
  animation-name: jackInTheBox;
}
```

## Notes

- Change the speed with `--animate-duration` (default 1s) on the element or on `:root`.
- Users who prefer reduced motion get a near-instant version from the media query above.
- Exit animations leave the element invisible; remove it or restore it after `animationend`.