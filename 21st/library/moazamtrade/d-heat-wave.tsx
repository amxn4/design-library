import { Heatmap } from "@paper-design/shaders-react"

export default function DHeatWave() {
  return (
    <Heatmap
      colors={["#11206a", "#1f3ba2", "#2f63e7", "#6bd7ff", "#ffe679", "#ff991e", "#ff4c00"]}
      colorBack="#00000000"
      speed={1}
      contour={0.5}
      angle={0}
      noise={0}
      innerGlow={0.5}
      outerGlow={0.5}
      scale={0.75}
      image="https://cdn.21st.dev/assets/mirror/ee/ee6d51128e200f0a73e0a5bc415373e4de6d9c8b30b30420a63c2684537cad96.png"
      frame={0}
      style={{
        backgroundColor: "#000000",
        borderRadius: "12px",
        height: "516px",
        width: "516px",
      }}
    />
  )
}