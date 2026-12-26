import { useMemo, useState } from 'react'
import { Animated, PanResponder, Text, View } from 'react-native'
import type { RoommateResult } from '../lib/india-api'
import { formatVibeAnswers } from '../../../shared/india/quiz'
import { useTheme } from '../lib/theme'
import { Button, Chip, Heading, Muted, s } from './ui'

type Decision = 'save' | 'pass'

function ProfileCard({ entry, onSwipe }: { entry: RoommateResult; onSwipe: (decision: Decision) => void }) {
  const { palette } = useTheme()
  const [position] = useState(() => new Animated.ValueXY())
  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, gesture) =>
          Math.abs(gesture.dx) > 12 && Math.abs(gesture.dx) > Math.abs(gesture.dy),
        onPanResponderMove: (_, gesture) => position.setValue({ x: gesture.dx, y: 0 }),
        onPanResponderRelease: (_, gesture) => {
          if (Math.abs(gesture.dx) > 75) {
            position.setValue({ x: 0, y: 0 })
            onSwipe(gesture.dx > 0 ? 'save' : 'pass')
          } else {
            Animated.spring(position, { toValue: { x: 0, y: 0 }, useNativeDriver: true }).start()
          }
        },
        onPanResponderTerminate: () => {
          Animated.spring(position, { toValue: { x: 0, y: 0 }, useNativeDriver: true }).start()
        },
      }),
    [onSwipe, position],
  )
  const { profile, result } = entry
  const vibeTraits = formatVibeAnswers(profile.answers)

  return (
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
      <View
        style={{
          height: 136,
          backgroundColor: palette.subtle,
          borderBottomWidth: 1,
          borderBottomColor: palette.border,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <View
          style={{
            width: 68,
            height: 68,
            borderRadius: 34,
            backgroundColor: palette.surface,
            borderWidth: 1,
            borderColor: palette.border,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ fontSize: 26, fontWeight: '700', color: palette.textPrimary }}>
            {profile.name.slice(0, 1).toUpperCase()}
          </Text>
        </View>
        <View style={s.cardBadges}>
          <View style={[s.typeBadge, { backgroundColor: palette.brandSoft }]}>
            <Text style={[s.badgeText, { color: palette.brandText }]}>
              {result.score === null ? 'Unscored' : `${result.score}% match`}
            </Text>
          </View>
          {profile.demo && (
            <View style={[s.typeBadge, { backgroundColor: palette.surface }]}>
              <Text style={[s.badgeText, { color: palette.textSecondary }]}>Sample</Text>
            </View>
          )}
        </View>
      </View>

      <View style={{ padding: 16, gap: 10 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
          <View style={{ flex: 1 }}>
            <Text style={[s.sectionTitle, { color: palette.textPrimary }]}>
              {profile.name}, {profile.age}
            </Text>
            <Text style={{ fontSize: 13, color: palette.textSecondary, marginTop: 2 }}>
              {profile.area}, {profile.city}
            </Text>
          </View>
          <Text style={{ fontSize: 14, fontWeight: '700', color: palette.textPrimary }}>
            ₹{profile.minRent.toLocaleString('en-IN')}–₹{profile.maxRent.toLocaleString('en-IN')}
          </Text>
        </View>
        <Muted>{profile.bio}</Muted>
        <View style={s.wrapRow}>
          {result.reasons.map(reason => (
            <Chip key={reason} tone="teal">
              {reason}
            </Chip>
          ))}
          {result.headsUp && <Chip>Heads-up: {result.headsUp}</Chip>}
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
  )
}

export function FlatmateDeck({ entries, onEdit }: { entries: RoommateResult[]; onEdit: () => void }) {
  const { palette } = useTheme()
  const [decisions, setDecisions] = useState<Decision[]>([])
  const [showSaved, setShowSaved] = useState(false)
  const current = entries[decisions.length]
  const saved = entries.filter((_, index) => decisions[index] === 'save')
  const decide = (decision: Decision) =>
    setDecisions(previous => (previous.length < entries.length ? [...previous, decision] : previous))

  return (
    <View style={{ gap: 14 }}>
      <Heading>Compatible flatmates</Heading>
      <Muted>Swipe right to save or left to pass. Ranked by your preferences.</Muted>

      {showSaved ? (
        <>
          {!saved.length && <Muted>No saved profiles in this search yet.</Muted>}
          {saved.map(({ profile, result }) => (
            <View
              key={profile.id}
              style={[
                s.roomCard,
                { backgroundColor: palette.surface, borderColor: palette.border, padding: 16, gap: 4 },
              ]}
            >
              <Text style={[s.cardTitle, { color: palette.textPrimary }]}>
                {profile.name}, {profile.age}
              </Text>
              <Muted>
                {profile.area}, {profile.city} · {result.score === null ? 'Unscored' : `${result.score}% match`}
              </Muted>
            </View>
          ))}
        </>
      ) : current ? (
        <>
          <Muted>
            Profile {decisions.length + 1} of {entries.length}
          </Muted>
          <ProfileCard key={current.profile.id} entry={current} onSwipe={decide} />
          <View style={s.row}>
            <View style={{ flex: 1 }}>
              <Button secondary label="Pass" onPress={() => decide('pass')} />
            </View>
            <View style={{ flex: 1 }}>
              <Button label="Save" onPress={() => decide('save')} />
            </View>
          </View>
        </>
      ) : (
        <Muted>
          {entries.length ? 'You have reviewed every profile in this search.' : 'No profiles match yet.'}
        </Muted>
      )}

      <Button
        secondary
        label={showSaved ? 'Back to deck' : `Saved profiles (${saved.length})`}
        onPress={() => setShowSaved(!showSaved)}
      />
      {!showSaved && (
        <Button
          secondary
          label="Undo last swipe"
          disabled={!decisions.length}
          onPress={() => setDecisions(previous => previous.slice(0, -1))}
        />
      )}
      <Button secondary label="Edit preferences" onPress={onEdit} />
    </View>
  )
}
