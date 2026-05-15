import { useState, useCallback } from 'react';
import * as Haptics from 'expo-haptics';
import { getApiKey } from '../lib/keyStore';
import { saveRun, type Persona, type Stats, type Report, type SimulationRun } from '../lib/storage';

export type Phase = 'idle' | 'boot' | 'counter' | 'streaming' | 'done' | 'error';

export function useSimulation() {
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [report, setReport] = useState<Report | null>(null);
  const [phase, setPhase] = useState<Phase>('idle');
  const [error, setError] = useState<string | null>(null);
  const [savedRun, setSavedRun] = useState<SimulationRun | null>(null);

  const reset = useCallback(() => {
    setPersonas([]);
    setStats(null);
    setReport(null);
    setPhase('idle');
    setError(null);
    setSavedRun(null);
  }, []);

  const run = useCallback(async (idea: string) => {
    reset();
    setPhase('boot');

    try {
      const key = await getApiKey();
      if (!key) {
        setError('No API key found');
        setPhase('error');
        return;
      }

      // Boot phase — 2.5s
      await new Promise((r) => setTimeout(r, 2500));
      setPhase('counter');

      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': key,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 4000,
          system: `You are a brutally honest simulation engine. You generate the reactions of 1000 real, diverse people to a product idea. Be specific. Be real. Don't flatter. Include skeptics, confused users, power users, evangelists, and people who simply don't care.\n\nRespond ONLY with valid JSON. No markdown. No explanation. No preamble. Just the JSON object.`,
          messages: [
            {
              role: 'user',
              content: `Simulate 1000 users reacting to this idea: "${idea}"

Return exactly this JSON:
{
  "stats": {
    "retention": <0-100>,
    "rageQuits": <number>,
    "fans": <number>,
    "confused": <number>
  },
  "personas": [
    {
      "name": "<FirstName L.>",
      "role": "<job title, age>",
      "sentiment": "loved" | "meh" | "bounced",
      "reaction": "<1-2 brutally honest sentences>"
    }
  ],
  "report": {
    "landed": ["<specific thing that worked>", "<another>", "<another>"],
    "killed": ["<specific thing that failed>", "<another>", "<another>"],
    "getsIt": ["<audience segment>", "<another>", "<another>"],
    "bounced": ["<audience segment>", "<another>", "<another>"],
    "verdict": "<one definitive sentence about this idea. no hedging. be brutal.>"
  }
}

Generate exactly 16 personas. Make them diverse: age 18-65, different jobs, different technical levels, different motivations.`,
            },
          ],
        }),
      });

      if (!res.ok) {
        const errBody = await res.text();
        throw new Error(`API error ${res.status}: ${errBody}`);
      }

      const data = await res.json();
      const raw = data.content[0].text;

      let jsonStr = raw.trim();
      if (jsonStr.startsWith('```')) {
        jsonStr = jsonStr.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
      }

      const parsed = JSON.parse(jsonStr);
      setStats(parsed.stats);
      setReport(parsed.report);

      // Counter animation time
      await new Promise((r) => setTimeout(r, 2500));
      setPhase('streaming');

      // Stream personas with delay
      for (let i = 0; i < parsed.personas.length; i++) {
        await new Promise((r) => setTimeout(r, 200));
        setPersonas((prev) => [...prev, parsed.personas[i]]);
      }

      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setPhase('done');

      const saved = await saveRun({
        idea,
        stats: parsed.stats,
        report: parsed.report,
        personas: parsed.personas,
      });
      setSavedRun(saved);
    } catch (e: any) {
      console.error('Simulation error:', e);
      setError(e.message || 'Something went wrong');
      setPhase('error');
    }
  }, [reset]);

  return { run, personas, stats, report, phase, error, savedRun, reset };
}
