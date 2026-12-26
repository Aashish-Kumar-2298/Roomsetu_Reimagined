import { useState } from 'react'
import { Alert, Switch, Text, View } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { Button, Choice, Heading, Label, Muted, Range, Screen, s } from '../components/ui'
import { useStore } from '../lib/store'
import { useTheme } from '../lib/theme'
import { getQuizQuestions, vibeQuestions } from '../../../shared/india/quiz'
import type { Answers, Question } from '../../../shared/matching/types'

const questions = getQuizQuestions({ includeBudget: true })

export default function Quiz() {
  const { mode } = useLocalSearchParams<{ mode?: string }>()
  const isEditMode = mode === 'edit'
  const { state, update, saveVibeAnswers } = useStore()
  const { palette } = useTheme()

  // Edit mode: local draft pre-filled with existing answers (never resets/deletes on entry).
  const [draft, setDraft] = useState<Answers>(() => ({ ...state.profile.answers }))

  if (isEditMode) {
    const setDraftAnswer = (key: Question, value: string | number | undefined, dealbreaker?: boolean) => {
      setDraft(prev => {
        const next = { ...prev }
        if (value === undefined) {
          delete next[key]
        } else {
          next[key] = { value, dealbreaker: dealbreaker ?? prev[key]?.dealbreaker ?? false }
        }
        return next
      })
    }

    const handleSave = () => {
      saveVibeAnswers(draft)
      Alert.alert(
        'Vibe preferences updated',
        'Vibe preferences updated. Matches will recalculate.',
        [{ text: 'OK', onPress: () => router.replace('/settings') }],
      )
    }

    return (
      <Screen back title="Edit vibe quiz">
        <View style={{ gap: 4 }}>
          <Heading>Edit your vibe</Heading>
          <Muted>
            Your existing answers are pre-filled. Update any question or dealbreaker toggle and save to re-rank your matches.
          </Muted>
        </View>

        {vibeQuestions.map(q => {
          const current = draft[q.key]
          return (
            <View
              key={q.key}
              style={{
                backgroundColor: palette.surface,
                borderRadius: 16,
                borderWidth: 1,
                borderColor: palette.border,
                padding: 16,
                gap: 8,
              }}
            >
              <Label>{q.prompt}</Label>
              {q.scaleHint && <Muted>{q.scaleHint}</Muted>}
              <View style={{ gap: 6 }}>
                {q.options.map(([value, label]) => (
                  <Choice
                    key={String(value)}
                    label={q.kind === 'scale' ? `${value} · ${label}` : label}
                    selected={current?.value === value}
                    onPress={() => setDraftAnswer(q.key, value, current?.dealbreaker ?? false)}
                  />
                ))}
              </View>
              <View style={[s.row, { justifyContent: 'space-between', paddingTop: 4 }]}>
                <Text style={{ fontSize: 13, fontWeight: '500', color: palette.textSecondary }}>
                  Dealbreaker
                </Text>
                <Switch
                  value={current?.dealbreaker ?? false}
                  disabled={!current}
                  onValueChange={v => {
                    if (current && (typeof current.value === 'string' || typeof current.value === 'number')) {
                      setDraftAnswer(q.key, current.value, v)
                    }
                  }}
                  trackColor={{ false: palette.borderStrong, true: palette.brand }}
                />
              </View>
              {current && (
                <Button
                  secondary
                  label="Clear this answer"
                  onPress={() => setDraftAnswer(q.key, undefined)}
                />
              )}
            </View>
          )
        })}

        <Button label="Save vibe preferences" onPress={handleSave} />
        <Button secondary label="Cancel" onPress={() => router.back()} />
      </Screen>
    )
  }

  // Initial onboarding step-by-step quiz mode (preserves existing answers)
  const index = Math.min(state.quizStep, questions.length - 1)
  const q = questions[index]
  const answer = state.profile.answers[q.key]

  function save(value: string | number, dealbreaker = answer?.dealbreaker ?? false) {
    update(st => ({
      ...st,
      profile: {
        ...st.profile,
        answers: { ...st.profile.answers, [q.key]: { value, dealbreaker } },
        ...(q.key === 'budget' && typeof value === 'number'
          ? { budget: [Math.min(st.profile.budget[0], value), value] as [number, number] }
          : {}),
      },
    }))
  }

  function advance(skip = false) {
    update(st => {
      const answers = { ...st.profile.answers }
      if (skip) delete answers[q.key]
      return {
        ...st,
        profile: { ...st.profile, answers },
        quizStep: Math.min(index + 1, questions.length - 1),
      }
    })
    if (index === questions.length - 1) router.replace(state.complete ? '/settings' : '/setup')
  }

  return (
    <Screen back title="Vibe quiz">
      <Muted>
        Question {index + 1} of {questions.length}
      </Muted>
      <View style={[s.track, { backgroundColor: palette.subtle }]}>
        <View
          style={[
            s.fill,
            {
              width: `${((index + 1) / questions.length) * 100}%`,
              backgroundColor: palette.brand,
            },
          ]}
        />
      </View>
      <Heading>{q.prompt}</Heading>
      {q.kind === 'scale' && q.key !== 'budget' && (
        <>
          {q.scaleHint && <Muted>{q.scaleHint}</Muted>}
          {(q.options ?? []).map(([v, label]) => (
            <Choice key={String(v)} label={`${v} · ${label}`} selected={answer?.value === v} onPress={() => save(v)} />
          ))}
        </>
      )}
      {q.kind === 'choice' &&
        q.options?.map(([value, label]) => (
          <Choice key={String(value)} label={label} selected={answer?.value === value} onPress={() => save(value)} />
        ))}
      {q.key === 'budget' && (
        <>
          <Muted>
            ₹{state.profile.budget[0].toLocaleString('en-IN')}–₹{state.profile.budget[1].toLocaleString('en-IN')} per month
          </Muted>
          <Muted>Minimum</Muted>
          <Range
            min={0}
            max={state.profile.budget[1]}
            step={500}
            value={state.profile.budget[0]}
            onChange={v => update(st => ({ ...st, profile: { ...st.profile, budget: [v, st.profile.budget[1]] } }))}
          />
          <Muted>Maximum</Muted>
          <Range min={3000} max={30000} step={500} value={state.profile.budget[1]} onChange={v => save(v)} />
          {!answer && <Button secondary label="Use current budget" onPress={() => save(state.profile.budget[1])} />}
        </>
      )}
      <View style={s.row}>
        <Text style={[s.label, { flex: 1, color: palette.textPrimary }]}>Dealbreaker</Text>
        <Switch
          value={answer?.dealbreaker ?? false}
          disabled={!answer}
          onValueChange={v => {
            if (answer) save(answer.value as string | number, v)
          }}
          trackColor={{ false: palette.borderStrong, true: palette.brand }}
        />
      </View>
      <Muted>A different answer will exclude a match when this is on.</Muted>
      <Button
        label={index === questions.length - 1 ? 'Finish quiz' : 'Continue'}
        disabled={!answer && q.key !== 'budget'}
        onPress={() => advance()}
      />
      {q.key === 'budget' && (
        <Button secondary label="Skip budget" onPress={() => advance(true)} />
      )}
      {index > 0 && (
        <Button
          secondary
          label="Previous question"
          onPress={() => update(st => ({ ...st, quizStep: index - 1 }))}
        />
      )}
    </Screen>
  )
}
