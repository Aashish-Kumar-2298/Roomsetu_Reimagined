import { useCallback, useState } from 'react'
import { router, useFocusEffect } from 'expo-router'
import { Text, View } from 'react-native'
import { Button, Chip, Heading, Muted, Screen, s } from '../components/ui'
import { RoomCard } from '../components/room-card'
import { fetchRooms } from '../lib/india-api'
import { useStore } from '../lib/store'
import { useTheme } from '../lib/theme'
import type { Room } from '../../../shared/india/types'

export default function Welcome() {
  const { state, ready } = useStore()
  const { palette } = useTheme()
  const [rooms, setRooms] = useState<Room[]>([])
  const [status, setStatus] = useState('Loading featured rooms…')

  const load = useCallback(async () => {
    setStatus('Loading featured rooms…')
    try {
      const data = await fetchRooms(new URLSearchParams())
      setRooms(data.slice(0, 3))
      setStatus(data.length ? '' : 'No rooms available yet.')
    } catch (e) {
      setRooms([])
      setStatus(e instanceof Error ? e.message : 'Start the Roomsetu server to load listings.')
    }
  }, [])

  useFocusEffect(useCallback(() => { void load() }, [load]))

  return (
    <Screen>
      {/* Tactile Neo-Modernism Hero Card — 90% neutral, 1 coral primary CTA */}
      <View
        style={{
          backgroundColor: palette.surface,
          borderRadius: 16,
          borderWidth: 1,
          borderColor: palette.border,
          padding: 20,
          gap: 14,
        }}
      >
        <View style={{ alignSelf: 'flex-start' }}>
          <Chip tone="teal">Verified flows · Across India</Chip>
        </View>

        <Text
          style={{
            fontSize: 30,
            lineHeight: 35,
            fontWeight: '700',
            letterSpacing: -0.6,
            color: palette.textPrimary,
          }}
        >
          Find your room.{'\n'}Find your people.
        </Text>

        <Muted>
          Browse rooms, shared flats, and PGs across India — ranked by budget, move-in date, and lifestyle vibe.
        </Muted>

        <View style={{ gap: 10, paddingTop: 4 }}>
          {state.complete ? (
            <>
              <Button label="Browse rooms" onPress={() => router.push('/india')} />
              <Button secondary label="Find roommates" onPress={() => router.push('/india/roommates')} />
            </>
          ) : (
            <>
              <Button label="Login / Create account" disabled={!ready} onPress={() => router.push('/sign-in')} />
              <Button secondary label="Browse rooms" onPress={() => router.push('/india')} />
            </>
          )}
        </View>

        <View
          style={{
            flexDirection: 'row',
            borderTopWidth: 1,
            borderTopColor: palette.border,
            paddingTop: 14,
            marginTop: 2,
          }}
        >
          {[
            ['36', 'States & UTs'],
            ['10', 'Vibe signals'],
            ['0%', 'Brokerage'],
          ].map(([value, label]) => (
            <View key={label} style={{ flex: 1 }}>
              <Text style={{ fontSize: 18, fontWeight: '700', color: palette.textPrimary }}>
                {value}
              </Text>
              <Text style={{ fontSize: 12, color: palette.textSecondary, marginTop: 1 }}>
                {label}
              </Text>
            </View>
          ))}
        </View>
      </View>

      {/* Featured Listings */}
      <View style={{ gap: 12, marginTop: 8 }}>
        <View style={{ gap: 2 }}>
          <Text style={[s.eyebrow, { color: palette.textSecondary }]}>FEATURED</Text>
          <Heading>Explore rooms</Heading>
        </View>
        {!!status && (
          <View
            style={{
              backgroundColor: palette.surface,
              borderWidth: 1,
              borderColor: palette.border,
              borderRadius: 16,
              padding: 16,
              gap: 10,
            }}
          >
            <Muted>{status}</Muted>
            <Button secondary label="Refresh listings" onPress={() => void load()} />
          </View>
        )}
        {rooms.map(room => (
          <RoomCard
            key={room.id}
            room={room}
            onPress={() =>
              state.complete
                ? router.push({ pathname: '/india/[id]', params: { id: room.id } })
                : router.push('/sign-in')
            }
          />
        ))}
        <Button
          secondary
          label={state.complete ? 'View all rooms' : 'Sign in to view all rooms'}
          onPress={() => router.push(state.complete ? '/india' : '/sign-in')}
        />
      </View>

      {/* Roommates Card */}
      <View
        style={{
          backgroundColor: palette.surface,
          borderRadius: 16,
          borderWidth: 1,
          borderColor: palette.border,
          padding: 20,
          gap: 10,
          marginTop: 4,
        }}
      >
        <Text style={[s.sectionTitle, { color: palette.textPrimary }]}>How to find roommates & partners</Text>
        <Muted>
          1. Create your account and set your vibe.{'\n'}
          2. Swipe compatible roommate & partner cards.{'\n'}
          3. Edit your vibe anytime in Manage Account.
        </Muted>
        <Button
          secondary
          label={state.complete ? 'Swipe roommates' : 'Sign in for roommates'}
          onPress={() => router.push(state.complete ? '/india/roommates' : '/sign-in')}
        />
        <Button
          secondary
          label={state.complete ? 'Manage account' : 'Create account'}
          disabled={!ready}
          onPress={() => router.push(state.complete ? '/settings' : '/sign-in')}
        />
      </View>
    </Screen>
  )
}
