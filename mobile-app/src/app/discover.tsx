import { useMemo, useState } from 'react'
import { Animated, Image, PanResponder, Pressable, ScrollView, Text, View } from 'react-native'
import { rankMatches } from '../../../shared/matching/score.ts'
import { formatVibeAnswers } from '../../../shared/india/quiz'
import { Button, Chip, Choice, Heading, Muted, Screen, s } from '../components/ui'
import { Navigation, SafetyActions } from '../components/navigation'
import { areas, candidates } from '../lib/demo'
import { useStore } from '../lib/store'
import { useTheme } from '../lib/theme'

export default function Discover() {
  const { state, update } = useStore()
  const { palette } = useTheme()
  const [filter, setFilter] = useState('')
  const [showFilters, setShowFilters] = useState(false)
  const [position] = useState(() => new Animated.ValueXY())
  const ranked = useMemo(() => rankMatches(state.profile, candidates, state.blocked), [state.profile, state.blocked])
  const entry = ranked.find(x => !state.swipes.some(sw => sw.id === x.candidate.id) &&
    (!filter || x.candidate.areas.includes(filter)))
  const vibeTraits = entry ? formatVibeAnswers(entry.candidate.answers) : []

  function swipe(decision: 'like' | 'pass') {
    const id = entry?.candidate.id
    if (!id) return
    const mutual = decision === 'like' && candidates.some(c => c.id === id && c.likedMe)
    update(st =>
      st.swipes.some(sw => sw.id === id)
        ? st
        : {
            ...st,
            swipes: [...st.swipes, { id, decision }],
            messages:
              mutual && !st.messages[id]
                ? {
                    ...st.messages,
                    [id]: [{ text: 'Hi! Great to meet you.', mine: false, time: new Date().toISOString() }],
                  }
                : st.messages,
          },
    )
  }

  const pan = PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 12 && Math.abs(g.dx) > Math.abs(g.dy),
    onPanResponderMove: (_, g) => position.setValue({ x: g.dx, y: 0 }),
    onPanResponderRelease: (_, g) => {
      if (Math.abs(g.dx) > 75) swipe(g.dx > 0 ? 'like' : 'pass')
      position.setValue({ x: 0, y: 0 })
    },
    onPanResponderTerminate: () => position.setValue({ x: 0, y: 0 }),
  })

  return (
    <Screen scroll={false} title="Discover">
      <ScrollView contentContainerStyle={s.body}>
        <View style={s.row}>
          <View style={{ flex: 1 }}>
            <Heading>Discover</Heading>
            <Muted>Swipe right to save, left to pass</Muted>
          </View>
          <Pressable
            onPress={() => setShowFilters(!showFilters)}
            style={({ pressed }) => [
              {
                minHeight: 40,
                paddingHorizontal: 14,
                borderRadius: 9999,
                borderWidth: 1,
                borderColor: showFilters ? palette.brand : palette.border,
                backgroundColor: showFilters ? palette.brandSoft : palette.surface,
                justifyContent: 'center',
              },
              pressed && s.pressedScale,
            ]}
          >
            <Text style={{ fontSize: 13, fontWeight: '600', color: showFilters ? palette.brandText : palette.textPrimary }}>
              Filters
            </Text>
          </Pressable>
        </View>

        {showFilters && (
          <View style={{ gap: 8 }}>
            <Choice label="All areas" selected={!filter} onPress={() => setFilter('')} />
            {areas.map(a => (
              <Choice key={a} label={a} selected={filter === a} onPress={() => setFilter(a)} />
            ))}
          </View>
        )}

        {entry ? (
          <>
            <Animated.View
              {...pan.panHandlers}
              style={[
                s.roomCard,
                {
                  backgroundColor: palette.surface,
                  borderColor: palette.border,
                  transform: position.getTranslateTransform(),
                },
              ]}
            >
              <View>
                <Image
                  source={{ uri: entry.candidate.listingPhotos[0] || entry.candidate.photo }}
                  style={{ width: '100%', height: 210, backgroundColor: palette.subtle }}
                  resizeMode="cover"
                />
                <View
                  style={{
                    position: 'absolute',
                    top: 12,
                    right: 12,
                    backgroundColor: palette.brandSoft,
                    paddingHorizontal: 12,
                    paddingVertical: 6,
                    borderRadius: 9999,
                  }}
                >
                  <Text style={{ fontSize: 12, fontWeight: '700', color: palette.brandText }}>
                    {entry.result.score === null ? 'No score yet' : `${entry.result.score}% match`}
                  </Text>
                </View>
              </View>

              <View style={{ padding: 16, gap: 10 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                  <View style={{ flex: 1 }}>
                    <Text style={[s.sectionTitle, { color: palette.textPrimary }]}>
                      {entry.candidate.name}, {entry.candidate.age}
                    </Text>
                    <Muted>
                      {entry.candidate.occupation} · {entry.candidate.areas[0]}, Kanpur
                    </Muted>
                  </View>
                  <Text style={{ fontSize: 15, fontWeight: '700', color: palette.textPrimary }}>
                    ₹{entry.candidate.budget[1].toLocaleString('en-IN')}/mo
                  </Text>
                </View>

                <Muted>{entry.candidate.bio}</Muted>

                <View style={s.wrapRow}>
                  {entry.result.reasons.map(r => (
                    <Chip key={r} tone="teal">
                      {r}
                    </Chip>
                  ))}
                  {entry.result.headsUp && <Chip>Heads-up: {entry.result.headsUp}</Chip>}
                </View>

                {vibeTraits.length > 0 && (
                  <View
                    style={{
                      borderTopWidth: 1,
                      borderTopColor: palette.border,
                      paddingTop: 10,
                      gap: 6,
                    }}
                  >
                    <Text style={{ fontSize: 12, fontWeight: '600', color: palette.textSecondary }}>
                      Vibe & lifestyle
                    </Text>
                    <View style={s.wrapRow}>
                      {vibeTraits.map(item => (
                        <Chip key={item.key} tone={item.dealbreaker ? 'brand' : 'neutral'}>
                          {`${item.label}: ${item.value}${item.dealbreaker ? ' • Must' : ''}`}
                        </Chip>
                      ))}
                    </View>
                  </View>
                )}
              </View>
            </Animated.View>

            <View style={s.row}>
              <View style={{ flex: 1 }}>
                <Button secondary label="Pass" onPress={() => swipe('pass')} />
              </View>
              <View style={{ flex: 1 }}>
                <Button label="Save / Like" onPress={() => swipe('like')} />
              </View>
            </View>

            <SafetyActions id={entry.candidate.id} />
          </>
        ) : (
          <View
            style={[
              s.roomCard,
              { backgroundColor: palette.surface, borderColor: palette.border, padding: 20, gap: 6 },
            ]}
          >
            <Text style={[s.sectionTitle, { color: palette.textPrimary }]}>No more cards right now</Text>
            <Muted>Try clearing filters, undoing a swipe, or updating your vibe preferences.</Muted>
          </View>
        )}

        <Button
          secondary
          disabled={!state.swipes.length}
          label="Undo last swipe"
          onPress={() => update(st => ({ ...st, swipes: st.swipes.slice(0, -1) }))}
        />
      </ScrollView>
      <Navigation />
    </Screen>
  )
}
