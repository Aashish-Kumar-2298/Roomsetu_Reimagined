import { useEffect, useState } from 'react'
import { useLocalSearchParams } from 'expo-router'
import { Image, Text, View } from 'react-native'
import { Chip, Heading, Label, Muted, Screen, s } from '../../components/ui'
import { roomFallback } from '../../components/room-card'
import { fetchRoomById, roomPhoto } from '../../lib/india-api'
import { useTheme } from '../../lib/theme'
import type { Room } from '../../../../shared/india/types'

export default function IndiaDetail() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { palette } = useTheme()
  const [listing, setListing] = useState<{ id: string; room?: Room; error?: string }>()
  const [failedImageId, setFailedImageId] = useState('')
  const room = listing?.id === id ? listing.room : undefined
  const error = listing?.id === id ? listing.error : undefined

  useEffect(() => {
    const controller = new AbortController()
    fetchRoomById(id, controller.signal)
      .then(fetched => {
        if (!controller.signal.aborted) setListing({ id, room: fetched })
      })
      .catch(e => {
        if (e.name !== 'AbortError') {
          setListing({ id, error: e instanceof Error ? e.message : 'Listing could not be loaded.' })
        }
      })
    return () => controller.abort()
  }, [id])

  return (
    <Screen back title="Room details">
      {error ? (
        <Muted>{error}</Muted>
      ) : !room ? (
        <Muted>Loading…</Muted>
      ) : (
        <>
          <Image
            source={failedImageId === id || !room.photoUrl ? roomFallback : { uri: roomPhoto(room.photoUrl) }}
            onError={() => setFailedImageId(id)}
            style={{
              width: '100%',
              aspectRatio: 16 / 10,
              borderRadius: 16,
              backgroundColor: palette.subtle,
              borderWidth: 1,
              borderColor: palette.border,
            }}
            resizeMode="cover"
          />

          <View style={s.wrapRow}>
            <Chip>{room.type.toUpperCase()}</Chip>
            {room.demo ? <Chip>Sample</Chip> : <Chip tone="teal">Verified</Chip>}
          </View>

          <View style={{ gap: 4 }}>
            <Heading>{room.title}</Heading>
            <Muted>
              {room.area}, {room.city}, {room.state}
            </Muted>
          </View>

          <View
            style={{
              backgroundColor: palette.surface,
              borderRadius: 16,
              borderWidth: 1,
              borderColor: palette.border,
              padding: 16,
              gap: 12,
            }}
          >
            <Text style={{ fontSize: 22, fontWeight: '700', color: palette.textPrimary }}>
              ₹{room.rent.toLocaleString('en-IN')}{' '}
              <Text style={{ fontSize: 14, fontWeight: '400', color: palette.textSecondary }}>/ month</Text>
            </Text>

            <View style={{ borderTopWidth: 1, borderTopColor: palette.border, paddingTop: 12, gap: 10 }}>
              {[
                ['Deposit', '₹' + room.deposit.toLocaleString('en-IN')],
                ['Available from', room.availableFrom],
                ['Furnishing', room.furnishing.replace('_', ' ')],
                ['Preference', room.preference === 'any' ? 'Any' : room.preference],
              ].map(([label, value]) => (
                <View key={label} style={[s.row, { justifyContent: 'space-between' }]}>
                  <Muted>{label}</Muted>
                  <Label>{value}</Label>
                </View>
              ))}
            </View>
          </View>

          <View
            style={{
              backgroundColor: palette.surface,
              borderRadius: 16,
              borderWidth: 1,
              borderColor: palette.border,
              padding: 16,
              gap: 6,
            }}
          >
            <Text style={[s.cardTitle, { color: palette.textPrimary }]}>About this space</Text>
            <Muted>{room.description}</Muted>
          </View>
        </>
      )}
    </Screen>
  )
}
