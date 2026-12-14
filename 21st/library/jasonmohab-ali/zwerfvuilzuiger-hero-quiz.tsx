"use client"

import { useMemo, useState } from "react"

const questions = [
  {
    question: "Waar wordt de machine ingezet?",
    options: ["Gemeente of centrum", "Park of recreatiegebied", "Bedrijfsterrein", "Camping of terreinbeheer"],
  },
  {
    question: "Wat moet vooral worden verwijderd?",
    options: ["Licht zwerfvuil", "Bladeren en fijn vuil", "Hardnekkig vuil", "Gemengd straatvuil"],
  },
  {
    question: "Hoe wordt er gewerkt?",
    options: ["Korte routes", "Dagelijkse lange routes", "Ergonomische ondersteuning nodig", "Eerst demonstreren"],
  },
]

const advice = [
  "Kies compact wanneer routes smal zijn en wendbaarheid belangrijker is dan opvangvolume.",
  "Kies 240 liter wanneer de machine dagelijks langere rondes maakt in centrumgebieden.",
  "Kies Super of Hydro wanneer vuilbeeld, ergonomie of waterfunctie belangrijk zijn.",
]

export default function ZwerfvuilzuigerHeroQuiz() {
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<string[]>([])
  const finished = step >= questions.length

  const result = useMemo(() => {
    if (answers.some((answer) => answer.includes("Hardnekkig"))) return "Aria 240 Super Hydro"
    if (answers.some((answer) => answer.includes("Ergonomische"))) return "Aria 240 Super"
    if (answers.some((answer) => answer.includes("Korte"))) return "Aria 120 Basis"
    return "Aria 240 Basis"
  }, [answers])

  function choose(option: string) {
    setAnswers((current) => [...current, option])
    setStep((current) => current + 1)
  }

  function reset() {
    setAnswers([])
    setStep(0)
  }

  return (
    <div className="border border-white/20 bg-white p-5 shadow-2xl sm:p-6">
      <div className="mb-5 flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.2em] text-[#0054A1]">Machinekeuze</p>
          <h2 className="mt-1 text-2xl font-black text-gray-950">Snelle keuzehulp</h2>
        </div>
        <span className="bg-[#8dc149] px-3 py-1 text-xs font-black uppercase tracking-widest text-white">
          {finished ? "Advies" : `${step + 1}/${questions.length}`}
        </span>
      </div>

      {!finished ? (
        <div>
          <p className="mb-4 text-lg font-black text-gray-900">{questions[step].question}</p>
          <div className="grid gap-3">
            {questions[step].options.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => choose(option)}
                className="w-full border border-gray-200 bg-gray-50 px-4 py-3 text-left text-sm font-bold text-gray-800 transition hover:border-[#0054A1] hover:bg-white"
              >
                {option}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div>
          <p className="text-sm font-bold uppercase tracking-widest text-gray-500">Voorlopige richting</p>
          <h3 className="mt-2 text-3xl font-black text-[#0054A1]">{result}</h3>
          <div className="mt-5 space-y-3">
            {advice.map((item) => (
              <p key={item} className="border-l-4 border-[#8dc149] bg-gray-50 p-3 text-sm leading-relaxed text-gray-700">
                {item}
              </p>
            ))}
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <a href="/demo-aanvragen" className="inline-flex h-12 items-center justify-center bg-[#0054A1] px-4 text-sm font-black uppercase tracking-widest text-white">
              Demo aanvragen
            </a>
            <button type="button" onClick={reset} className="h-12 border-2 border-[#0054A1] px-4 text-sm font-black uppercase tracking-widest text-[#0054A1]">
              Opnieuw
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
