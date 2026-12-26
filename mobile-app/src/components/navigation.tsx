import { router, usePathname } from 'expo-router'
import { Alert, Pressable, Text, View } from 'react-native'
import { s } from './ui'
import { useStore } from '../lib/store'
import { useTheme } from '../lib/theme'

export function Navigation() {
  const path = usePathname()
  const { palette } = useTheme()

  return (
    <View
      style={{
        flexDirection: 'row',
        borderTopWidth: 1,
        borderColor: palette.border,
        backgroundColor: palette.surface,
        paddingHorizontal: 12,
        paddingVertical: 8,
        gap: 8,
      }}
    >
      {([
        ['/discover', 'Discover'],
        ['/matches', 'Matches'],
        ['/settings', 'Profile'],
      ] as const).map(([url, label]) => {
        const active = path === url
        return (
          <Pressable
            key={url}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => router.replace(url)}
            style={({ pressed }) => [
              {
                flex: 1,
                minHeight: 46,
                borderRadius: 12,
                backgroundColor: active ? palette.brandSoft : 'transparent',
                alignItems: 'center',
                justifyContent: 'center',
              },
              pressed && s.pressedScale,
            ]}
          >
            <Text
              style={{
                fontSize: 14,
                fontWeight: active ? '600' : '500',
                color: active ? palette.brandText : palette.textSecondary,
              }}
            >
              {label}
            </Text>
          </Pressable>
        )
      })}
    </View>
  )
}

export function SafetyActions({ id }: { id: string }) {
  const { update } = useStore()
  const { palette } = useTheme()

  const block = () =>
    Alert.alert('Block this profile?', 'It will disappear from your local discovery and matches.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Block', style: 'destructive', onPress: () => update(st => ({ ...st, blocked: [...st.blocked, id] })) },
    ])

  const report = (reason: string) =>
    update(st => ({ ...st, reports: [...st.reports, { id, reason }] }))

  return (
    <View style={[s.row, { gap: 16 }]}>
      <Pressable
        accessibilityRole="button"
        onPress={() =>
          Alert.alert('Report profile', 'Choose a reason for this demo report.', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Misleading listing', onPress: () => report('Misleading listing') },
            { text: 'Inappropriate behavior', onPress: () => report('Inappropriate behavior') },
          ])
        }
        style={({ pressed }) => [{ minHeight: 44, justifyContent: 'center' }, pressed && s.pressed]}
      >
        <Text style={{ fontSize: 13, fontWeight: '500', color: palette.textSecondary }}>Report</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        onPress={block}
        style={({ pressed }) => [{ minHeight: 44, justifyContent: 'center' }, pressed && s.pressed]}
      >
        <Text style={{ fontSize: 13, fontWeight: '500', color: '#DC2626' }}>Block</Text>
      </Pressable>
    </View>
  )
}
