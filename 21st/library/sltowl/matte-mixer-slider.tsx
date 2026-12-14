import { useId, useState, type CSSProperties } from "react";

export interface MixerChannel {
  id: string;
  label: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
}

export interface MatteMixerSliderProps {
  title?: string;
  legend?: string;
  channels?: MixerChannel[];
  onChange?: (values: Record<string, number>) => void;
  className?: string;
}

const defaultChannels: MixerChannel[] = [
  { id: "voice", label: "Voice", value: 72 },
  { id: "music", label: "Music", value: 48 },
  { id: "effects", label: "FX", value: 32 },
];

function percentOf(value: number, min: number, max: number) {
  return ((value - min) / (max - min)) * 100;
}

// React port of SLtowl/sl-ui-library's mixer-slider (public/packages/mixer-slider).
// Mirrors buttons.js's mountSlider() single-handle render path: percent is derived
// from the input value, written to --low/--high/--position/--fraction, and the
// output is formatted as "<value>%" (the component's data-format="percent" case).
function MatteMixerSlider({
  title = "Channel levels",
  legend = "Audio mixer",
  channels = defaultChannels,
  onChange,
  className,
}: MatteMixerSliderProps) {
  const uid = useId();
  const [values, setValues] = useState<Record<string, number>>(() =>
    Object.fromEntries(channels.map((channel) => [channel.id, channel.value])),
  );

  const handleInput = (id: string, next: number) => {
    const updated = { ...values, [id]: next };
    setValues(updated);
    onChange?.(updated);
  };

  return (
    <fieldset className={["mixer-group", className].filter(Boolean).join(" ")}>
      <legend className="slider-sr">{legend}</legend>
      <p className="mixer-title">{title}</p>
      <div className="mixer-channels">
        {channels.map((channel) => {
          const min = channel.min ?? 0;
          const max = channel.max ?? 100;
          const step = channel.step ?? 1;
          const value = values[channel.id] ?? channel.value;
          const p = percentOf(value, min, max);
          const inputId = `${uid}-${channel.id}`;
          const style = {
            "--low": "0%",
            "--high": `${p}%`,
            "--position": `${p}%`,
            "--fraction": String(p / 100),
          } as CSSProperties;

          return (
            <div
              key={channel.id}
              className="sl-slider sl-slider--vertical slider-channel"
              data-slider={channel.id}
              data-format="percent"
              data-zero={String(p === 0)}
              data-quiet={String(p <= 50)}
              style={style}
            >
              <div className="slider-header">
                <label htmlFor={inputId}>{channel.label}</label>
                <output htmlFor={inputId} data-output>
                  {value}%
                </output>
              </div>
              <div className="slider-track">
                <span className="slider-rail" aria-hidden="true">
                  <span className="slider-fill" />
                </span>
                <input
                  className="slider-input"
                  id={inputId}
                  name={channel.id}
                  type="range"
                  min={min}
                  max={max}
                  step={step}
                  value={value}
                  aria-orientation="vertical"
                  aria-valuetext={`${value}%`}
                  onChange={(event) =>
                    handleInput(channel.id, Number(event.target.value))
                  }
                />
              </div>
              <div className="slider-ends">
                <span>{min}</span>
                <span>{max}</span>
              </div>
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}

export default MatteMixerSlider;
