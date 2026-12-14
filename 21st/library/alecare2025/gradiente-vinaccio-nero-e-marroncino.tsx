function a1({ className: _ }) {
  return Ul.jsxs("div", {
    "aria-hidden": "true",
    className: _,
    style: {
      position: "relative",
      overflow: "hidden",
      width: "100%",
      height: "100%",
      containerType: "size",
    },
    children: [
      Ul.jsx("div", {
        style: {
          position: "absolute",
          inset: 0,
          backgroundColor: "#47242E",
          backgroundImage: `url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)' opacity='0.085'/></svg>"), radial-gradient(circle at 65.58% 46.03%, rgba(71, 36, 46, 1) 0%, rgba(71, 36, 46, 0.844) 19.02%, rgba(71, 36, 46, 0.5) 38.05%, rgba(71, 36, 46, 0.156) 57.07%, rgba(71, 36, 46, 0) 76.1%), radial-gradient(circle at 28.38% 73.04%, rgba(109, 94, 79, 1) 0%, rgba(109, 94, 79, 0.844) 19.02%, rgba(109, 94, 79, 0.5) 38.05%, rgba(109, 94, 79, 0.156) 57.07%, rgba(109, 94, 79, 0) 76.1%), radial-gradient(circle at 52.62% 18.32%, rgba(0, 0, 0, 1) 0%, rgba(0, 0, 0, 0.844) 19.02%, rgba(0, 0, 0, 0.5) 38.05%, rgba(0, 0, 0, 0.156) 57.07%, rgba(0, 0, 0, 0) 76.1%), radial-gradient(circle at 79.22% 84.38%, rgba(109, 94, 79, 1) 0%, rgba(109, 94, 79, 0.844) 19.02%, rgba(109, 94, 79, 0.5) 38.05%, rgba(109, 94, 79, 0.156) 57.07%, rgba(109, 94, 79, 0) 76.1%)`,
          backgroundSize: "120px 120px, auto, auto, auto, auto",
          backgroundBlendMode: "overlay, normal, normal, normal, normal",
        },
      }),
      Ul.jsxs("svg", {
        "aria-hidden": "true",
        style: {
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          opacity: 0.085,
          mixBlendMode: "overlay",
        },
        children: [
          Ul.jsxs("filter", {
            id: "grain-d901b7f9",
            children: [
              Ul.jsx("feTurbulence", {
                type: "fractalNoise",
                baseFrequency: "0.8",
                numOctaves: "2",
                stitchTiles: "stitch",
              }),
              Ul.jsx("feColorMatrix", { type: "saturate", values: "0" }),
            ],
          }),
          Ul.jsx("rect", {
            width: "100%",
            height: "100%",
            filter: "url(#grain-d901b7f9)",
          }),
        ],
      }),
    ],
  });
}

export default a1;
