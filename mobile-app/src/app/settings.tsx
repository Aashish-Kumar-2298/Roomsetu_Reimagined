import { router } from 'expo-router'
import { Alert, ScrollView, Share, Text, View } from 'react-native'
import { Button, Chip, Heading, Muted, Screen, s } from '../components/ui'
import { Navigation } from '../components/navigation'
import { formatVibeAnswers } from '../../../shared/india/quiz'
import { useStore } from '../lib/store'
import { useTheme } from '../lib/theme'

export default function Settings() {
  const { state, update, logout } = useStore()
  const { palette } = useTheme()
  const vibeTraits = formatVibeAnswers(state.profile.answers)

  function remove() {
    Alert.alert('Delete local demo data?', 'Your profile, swipes and messages on this device will be cleared.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          logout()
          router.replace('/')
        },
      },
    ])
  }

  return (
    <Screen scroll={false} title="Profile">
      <ScrollView contentContainerStyle={s.body}>
        <View style={{ gap: 4 }}>
          <Heading>{state.profile.name || 'Your profile'}</Heading>
          <Muted>
            {state.profile.occupation ? `${state.profile.occupation} · ` : ''}
            {state.profile.city || 'Kanpur'}
          </Muted>
        </View>

        {/* Vibe Summary Card */}
        <View
          style={{
            backgroundColor: palette.surface,
            borderRadius: 16,
            borderWidth: 1,
            borderColor: palette.border,
            padding: 16,
            gap: 10,
          }}
        >
          <Text style={[s.cardTitle, { color: palette.textPrimary }]}>Your vibe preferences</Text>
          {vibeTraits.length > 0 ? (
            <View style={s.wrapRow}>
              {vibeTraits.map(item => (
                <Chip key={item.key} tone={item.dealbreaker ? 'brand' : 'neutral'}>
                  {`${item.label}: ${item.value}${item.dealbreaker ? ' • Must' : ''}`}
                </Chip>
              ))}
            </View>
          ) : (
            <Muted>No vibe answers saved yet. Tap below to set your preferences.</Muted>
          )}
          <Button
            label="Edit vibe quiz"
            onPress={() => router.push({ pathname: '/quiz', params: { mode: 'edit' } })}
          />
        </View>

        <Button
          secondary
          label="Edit profile"
          onPress={() => router.push({ pathname: '/profile', params: { edit: '1' } })}
        />
        <Button
          secondary
          label="Edit room or preferences"
          onPress={() => router.push('/setup')}
        />
        <Button
          secondary
          label={state.profile.visible ? 'Pause visibility' : 'Resume visibility'}
          onPress={() =>
            update(st => ({
              ...st,
              profile: { ...st.profile, visible: !st.profile.visible },
            }))
          }
        />
        <Button
          secondary
          label="Export local data"
          onPress={() => Share.share({ message: JSON.stringify(state, null, 2) })}
        />
        <Button secondary label="Delete local data" onPress={remove} />
      </ScrollView>
      <Navigation />
    </Screen>
  )
}
