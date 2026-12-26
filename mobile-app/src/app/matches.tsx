import { router } from 'expo-router'
import { Image, Pressable, ScrollView, Text, View } from 'react-native'
import { scoreMatch } from '../../../shared/matching/score.ts'
import { formatVibeAnswers } from '../../../shared/india/quiz'
import { Chip, Heading, Muted, Screen, s } from '../components/ui'
import { Navigation } from '../components/navigation'
import { candidates } from '../lib/demo'
import { useStore } from '../lib/store'
import { useTheme } from '../lib/theme'

export default function Matches() {
  const { state } = useStore()
  const { palette } = useTheme()

  // Live recalculation whenever state.profile.answers changes.
  const matches = candidates
    .filter(
      c =>
        c.likedMe &&
        !state.blocked.includes(c.id) &&
        state.swipes.some(sw => sw.id === c.id && sw.decision === 'like'),
    )
    .map(candidate => ({
      candidate,
      match: scoreMatch(state.profile, candidate),
      vibeTraits: formatVibeAnswers(candidate.answers),
    }))
    .sort((a, b) => {
      const sa = a.match.eligible ? (a.match.score ?? -1) : -2
      const sb = b.match.eligible ? (b.match.score ?? -1) : -2
      return sb - sa
    })

  const pending = state.swipes.filter(
    sw =>
      sw.decision === 'like' &&
      !candidates.find(c => c.id === sw.id)?.likedMe &&
      !state.blocked.includes(sw.id),
  ).length

  return (
    <Screen scroll={false} title="Matches">
      <ScrollView contentContainerStyle={s.body}>
        <View style={{ gap: 4 }}>
          <Heading>Your matches</Heading>
          <Muted>
            {pending ? `${pending} like(s) waiting for a response.` : 'Mutual likes ranked by current vibe compatibility.'}
          </Muted>
        </View>

        {matches.map(({ candidate: c, match, vibeTraits }) => (
          <Pressable
            key={c.id}
            onPress={() => router.push({ pathname: '/chat/[id]', params: { id: c.id } })}
            style={({ pressed }) => [
              s.roomCard,
              { backgroundColor: palette.surface, borderColor: palette.border, padding: 16, gap: 10 },
              pressed && s.pressedScale,
            ]}
          >
            <View style={s.row}>
              <Image
                source={{ uri: c.photo }}
                style={{ width: 52, height: 52, borderRadius: 14, backgroundColor: palette.subtle }}
              />
              <View style={{ flex: 1 }}>
                <Text style={[s.cardTitle, { color: palette.textPrimary }]}>
                  {c.name}, {c.age}
                </Text>
                <Muted>{state.messages[c.id]?.at(-1)?.text ?? `${c.areas[0]}, Kanpur · Say hello`}</Muted>
              </View>
              {match.eligible ? (
                <Chip tone="brand">{match.score === null ? 'New' : `${match.score}%`}</Chip>
              ) : (
                <Chip>Mismatch</Chip>
              )}
            </View>

            {match.eligible && (match.reasons.length > 0 || match.headsUp) && (
              <View style={s.wrapRow}>
                {match.reasons.map(r => (
                  <Chip key={r} tone="teal">
                    {r}
                  </Chip>
                ))}
                {match.headsUp && <Chip>Heads-up: {match.headsUp}</Chip>}
              </View>
            )}

            {!match.eligible && <Muted>No longer matches updated filter: {match.reason}</Muted>}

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
                  Vibe details
                </Text>
                <View style={s.wrapRow}>
                  {vibeTraits.map(item => (
                    <Chip key={item.key}>{`${item.label}: ${item.value}`}</Chip>
                  ))}
                </View>
              </View>
            )}
          </Pressable>
        ))}

        {!matches.length && (
          <View
            style={[
              s.roomCard,
              { backgroundColor: palette.surface, borderColor: palette.border, padding: 20, gap: 6 },
            ]}
          >
            <Text style={[s.cardTitle, { color: palette.textPrimary }]}>No mutual matches yet</Text>
            <Muted>Like a card in Discover to find a mutual match.</Muted>
          </View>
        )}
      </ScrollView>
      <Navigation />
    </Screen>
  )
}
