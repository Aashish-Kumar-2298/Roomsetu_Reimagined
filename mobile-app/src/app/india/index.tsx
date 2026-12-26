import { useCallback, useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import { router, useFocusEffect } from 'expo-router'
import { Button, Field, Heading, Label, Muted, Screen, s } from '../../components/ui'
import { RoomCard } from '../../components/room-card'
import { fetchRooms } from '../../lib/india-api'
import { useTheme } from '../../lib/theme'
import { indianStates } from '../../../../shared/india/locations'
import type { Room } from '../../../../shared/india/types'

export default function IndiaRooms() {
  const { palette } = useTheme()
  const [state, setState] = useState('')
  const [city, setCity] = useState('')
  const [area, setArea] = useState('')
  const [maxRent, setMaxRent] = useState('')
  const [filters, setFilters] = useState({ state: '', city: '', area: '', maxRent: '', type: '' })
  const [selecting, setSelecting] = useState(false)
  const [rooms, setRooms] = useState<Room[]>([])
  const [status, setStatus] = useState('Loading rooms…')

  const load = useCallback(async () => {
    setStatus('Loading rooms…')
    const query = new URLSearchParams()
    if (filters.state) query.set('state', filters.state)
    if (filters.city) query.set('city', filters.city)
    if (filters.area) query.set('area', filters.area)
    if (filters.maxRent) query.set('maxRent', filters.maxRent)
    if (filters.type) query.set('type', filters.type)
    try {
      const data = await fetchRooms(query)
      setRooms(data)
      setStatus(data.length ? '' : 'No rooms found.')
    } catch (e) {
      setRooms([])
      setStatus(e instanceof Error ? e.message : 'Could not connect. Check the server address and try again.')
    }
  }, [filters])

  useFocusEffect(useCallback(() => { void load() }, [load]))

  return (
    <Screen back title="Browse rooms">
      <View style={{ gap: 4 }}>
        <Heading>Explore rooms</Heading>
        <Muted>Rooms, flats, PGs, and hostels across India.</Muted>
      </View>

      {/* Pill property type filters */}
      <View style={s.wrapRow}>
        {[
          ['', 'All'],
          ['room', 'Rooms'],
          ['flat', 'Flats'],
          ['pg', 'PGs'],
          ['hostel', 'Hostels'],
        ].map(([type, label]) => {
          const active = filters.type === type
          return (
            <Pressable
              key={label}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              style={({ pressed }) => [
                {
                  minHeight: 40,
                  paddingHorizontal: 14,
                  borderRadius: 9999,
                  borderWidth: 1,
                  justifyContent: 'center',
                  backgroundColor: active ? palette.brandSoft : palette.surface,
                  borderColor: active ? palette.brand : palette.border,
                },
                pressed && s.pressedScale,
              ]}
              onPress={() => setFilters(f => ({ ...f, type }))}
            >
              <Text style={{ fontSize: 13, fontWeight: '600', color: active ? palette.brandText : palette.textSecondary }}>
                {label}
              </Text>
            </Pressable>
          )
        })}
      </View>

      <Button label="List a room" onPress={() => router.push('/india/new')} />

      {/* Hairline filter surface */}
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
        <Text style={[s.cardTitle, { color: palette.textPrimary }]}>Filters</Text>
        <Muted>Refine by state, city, area, and budget.</Muted>
        <Label>State or UT</Label>
        <Button secondary label={state || 'All states'} onPress={() => setSelecting(!selecting)} />
        {selecting && (
          <View style={{ gap: 6 }}>
            {['', ...indianStates].map(v => (
              <Pressable
                key={v}
                style={({ pressed }) => [
                  s.choice,
                  { backgroundColor: palette.canvas, borderColor: palette.border },
                  pressed && s.pressed,
                ]}
                onPress={() => {
                  setState(v)
                  setSelecting(false)
                }}
              >
                <Text style={[s.choiceText, { color: palette.textPrimary }]}>{v || 'All states'}</Text>
              </Pressable>
            ))}
          </View>
        )}
        <Label>City</Label>
        <Field value={city} onChangeText={setCity} placeholder="Any city" />
        <Label>Area</Label>
        <Field value={area} onChangeText={setArea} placeholder="Any locality" />
        <Label>Max rent (₹)</Label>
        <Field value={maxRent} onChangeText={setMaxRent} keyboardType="number-pad" placeholder="Any budget" />
        <View style={s.row}>
          <View style={{ flex: 1 }}>
            <Button
              label="Apply"
              onPress={() =>
                setFilters(f => ({ ...f, state, city: city.trim(), area: area.trim(), maxRent }))
              }
            />
          </View>
          <View style={{ flex: 1 }}>
            <Button
              secondary
              label="Clear"
              onPress={() => {
                setState('')
                setCity('')
                setArea('')
                setMaxRent('')
                setSelecting(false)
                setFilters({ state: '', city: '', area: '', maxRent: '', type: '' })
              }}
            />
          </View>
        </View>
      </View>

      <Button secondary label="Swipe roommates" onPress={() => router.push('/india/roommates')} />

      {!!status ? <Muted>{status}</Muted> : <Muted>{rooms.length} results</Muted>}
      {rooms.map(room => (
        <RoomCard
          key={room.id}
          room={room}
          onPress={() => router.push({ pathname: '/india/[id]', params: { id: room.id } })}
        />
      ))}
    </Screen>
  )
}
