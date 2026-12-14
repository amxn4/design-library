function LivingVineBackground({
  children: O,
  vineColor: P = "rgba(45, 255, 190, 0.8)",
  branchColor: F = "rgba(45, 255, 190, 0.6)",
  maxBranchLength: g = 50,
  className: Q = "",
}) {
  const J = _t.useRef(null),
    nl = _t.useRef(null),
    Al = _t.useRef({ x: window.innerWidth / 2, y: window.innerHeight / 2 }),
    R = _t.useRef([]),
    A = _t.useRef([]);
  return (
    _t.useEffect(() => {
      let N = !1;
      const W = J.current;
      if (!W) return;
      const j = W.getContext("2d");
      let zl = (W.width = window.innerWidth),
        Ol = (W.height = window.innerHeight);
      const gl = class gl {
        constructor(X, Nl) {
          ((this.points = [{ x: X, y: Nl }]),
            (this.life = 1),
            (this.angle = Math.random() * Math.PI * 2),
            (this.speed = Math.random() * 1.5 + 0.5),
            (this.length = 0));
        }
        update() {
          if (this.length >= g) {
            this.life -= 0.02;
            return;
          }
          this.angle += (Math.random() - 0.5) * 0.2;
          const X = this.points[this.points.length - 1],
            Nl = X.x + Math.cos(this.angle) * this.speed,
            Zl = X.y + Math.sin(this.angle) * this.speed;
          (this.points.push({ x: Nl, y: Zl }), this.length++);
        }
        draw() {
          (j.beginPath(), j.moveTo(this.points[0].x, this.points[0].y));
          for (let X = 1; X < this.points.length; X++)
            j.lineTo(this.points[X].x, this.points[X].y);
          ((j.strokeStyle = `rgba(45, 255, 190, ${this.life * 0.4})`),
            (j.lineWidth = 1),
            j.stroke());
        }
      };
      f(gl, "Branch");
      let jl = gl;
      const Hl = f((il) => {
          ((Al.current = { x: il.clientX, y: il.clientY }),
            R.current.push({ ...Al.current }),
            R.current.length > 100 && R.current.shift(),
            Math.random() > 0.95 &&
              A.current.push(new jl(il.clientX, il.clientY)));
        }, "handleMouseMove"),
        St = f(() => {
          ((zl = W.width = window.innerWidth),
            (Ol = W.height = window.innerHeight));
        }, "handleResize");
      (window.addEventListener("mousemove", Hl),
        window.addEventListener("resize", St));
      const nt = f(() => {
        if (!N) {
          if (
            ((j.fillStyle = "rgba(0, 5, 10, 0.1)"),
            j.fillRect(0, 0, zl, Ol),
            R.current.length > 1)
          ) {
            (j.beginPath(), j.moveTo(R.current[0].x, R.current[0].y));
            for (let il = 1; il < R.current.length; il++)
              j.lineTo(R.current[il].x, R.current[il].y);
            ((j.strokeStyle = P), (j.lineWidth = 2), j.stroke());
          }
          A.current = A.current.filter((il) => il.life > 0);
          for (const il of A.current) (il.update(), il.draw());
          nl.current = requestAnimationFrame(nt);
        }
      }, "animate");
      return (
        nt(),
        () => {
          ((N = !0),
            window.removeEventListener("mousemove", Hl),
            window.removeEventListener("resize", St),
            cancelAnimationFrame(nl.current));
        }
      );
    }, [P, F, g]),
    Rl.jsxs("div", {
      className: `relative h-screen w-screen overflow-hidden bg-black ${Q}`,
      style: { backgroundColor: "#00050a" },
      children: [
        Rl.jsx("canvas", {
          ref: J,
          className: "absolute inset-0 block h-full w-full z-0",
        }),
        Rl.jsx("div", {
          className: "relative z-10 h-full w-full",
          children: O,
        }),
      ],
    })
  );
}

export default LivingVineBackground;
