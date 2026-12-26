import { useState } from 'react'
import { Image, Pressable, Text, View } from 'react-native'
import type { Room } from '../../../shared/india/types'
import { isValidImageUrl } from '../../../shared/security/url'
import { roomPhoto } from '../lib/india-api'
import { useTheme } from '../lib/theme'
import { Chip, s } from './ui'

export const roomFallback = require('../../assets/room-fallback.jpg')

export function RoomCard({ room, onPress }: { room: Room; onPress: () => void }) {
  const [failed, setFailed] = useState(false)
  const { palette } = useTheme()
  const validPhoto = isValidImageUrl(room.photoUrl, { allowRelative: true, allowHttp: __DEV__ })

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`View ${room.title}`}
      onPress={onPress}
      style={({ pressed }) => [
        s.roomCard,
        { backgroundColor: palette.surface, borderColor: palette.border },
        pressed && s.pressedScale,
      ]}
    >
      <View>
        <Image
          source={failed || !validPhoto ? roomFallback : { uri: roomPhoto(room.photoUrl) }}
          onError={() => setFailed(true)}
          style={[s.roomImage, { backgroundColor: palette.subtle }]}
          resizeMode="cover"
        />
        <View style={s.cardBadges}>
          <View style={[s.typeBadge, { backgroundColor: palette.surface }]}>
            <Text style={[s.badgeText, { color: palette.textPrimary }]}>
              {room.type.toUpperCase()}
            </Text>
          </View>
          {room.demo ? (
            <View style={[s.typeBadge, { backgroundColor: palette.surface }]}>
              <Text style={[s.badgeText, { color: palette.textSecondary }]}>Sample</Text>
            </View>
          ) : (
            <View style={[s.lightBadge, { backgroundColor: palette.accentSoft }]}>
              <Text style={[s.badgeText, { color: palette.accent }]}>Verified</Text>
            </View>
          )}
        </View>
      </View>

      <View style={{ padding: 16, gap: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
          <View style={{ flex: 1 }}>
            <Text numberOfLines={1} style={[s.cardTitle, { color: palette.textPrimary }]}>
              {room.title}
            </Text>
            <Text numberOfLines={1} style={{ marginTop: 2, fontSize: 13, color: palette.textSecondary }}>
              {room.area}, {room.city}
            </Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={[s.priceText, { color: palette.textPrimary }]}>
              ₹{room.rent.toLocaleString('en-IN')}
            </Text>
            <Text style={{ fontSize: 11, color: palette.textSecondary }}>/month</Text>
          </View>
        </View>

        <View
          style={[
            s.wrapRow,
            { borderTopWidth: 1, borderTopColor: palette.border, paddingTop: 10 },
          ]}
        >
          <Chip>{room.furnishing.replace('_', ' ')}</Chip>
          <Chip>{room.availableFrom}</Chip>
        </View>
      </View>
    </Pressable>
  )
}
