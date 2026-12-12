# Flip In Y — Animate.css animation

Flip In Y is an Animate.css flip: the element turns over in 3D space. Add two classes to any element and it plays once; no JavaScript is needed unless you want to replay it.

## Markup

```html
<div class='animate__animated animate__flipInY'>Hello</div>
```

## Replay on demand

```js
function replay(node) {
  node.classList.remove('animate__animated', 'animate__flipInY');
  void node.offsetWidth;
  node.classList.add('animate__animated', 'animate__flipInY');
}
```

## CSS

```css
/* animate.css 4.1.1, MIT License, Copyright (c) 2020 Animate.css: .animate__flipInY */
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

@keyframes flipInY {
  from {
    transform: perspective(400px) rotate3d(0, 1, 0, 90deg);
    animation-timing-function: ease-in;
    opacity: 0;
  }

  40% {
    transform: perspective(400px) rotate3d(0, 1, 0, -20deg);
    animation-timing-function: ease-in;
  }

  60% {
    transform: perspective(400px) rotate3d(0, 1, 0, 10deg);
    opacity: 1;
  }

  80% {
    transform: perspective(400px) rotate3d(0, 1, 0, -5deg);
  }

  to {
    transform: perspective(400px);
  }
}

.animate__flipInY {
  backface-visibility: visible !important;
  animation-name: flipInY;
}
```

## Notes

- Change the speed with `--animate-duration` (default 1s) on the element or on `:root`.
- Users who prefer reduced motion get a near-instant version from the media query above.
- Exit animations leave the element invisible; remove it or restore it after `animationend`.