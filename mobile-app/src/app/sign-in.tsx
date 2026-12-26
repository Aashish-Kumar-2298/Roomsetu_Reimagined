import { router } from 'expo-router'
import { useState } from 'react'
import { Switch, Text, View } from 'react-native'
import { Button, Chip, Heading, Muted, Screen, s } from '../components/ui'
import { useStore } from '../lib/store'
import { useTheme } from '../lib/theme'

export default function SignIn() {
  const [consent, setConsent] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const { startSession } = useStore()
  const { palette } = useTheme()

  return (
    <Screen back title="Sign in">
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
          <Chip tone="teal">Auto-expiring local session</Chip>
        </View>
        <Heading>Welcome to Roomsetu</Heading>
        <Muted>
          This preview uses a local demo profile. Use fictional details while exploring — chat messages are never saved to disk.
        </Muted>

        <View
          style={[
            s.row,
            {
              backgroundColor: palette.canvas,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: palette.border,
              padding: 12,
            },
          ]}
        >
          <Text style={{ flex: 1, fontSize: 14, fontWeight: '500', color: palette.textPrimary }}>
            Save demo details on this device (auto-expires)
          </Text>
          <Switch
            value={consent}
            onValueChange={setConsent}
            trackColor={{ false: palette.borderStrong, true: palette.brand }}
          />
        </View>

        <View
          style={[
            s.row,
            {
              backgroundColor: palette.canvas,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: palette.border,
              padding: 12,
            },
          ]}
        >
          <Text style={{ flex: 1, fontSize: 14, fontWeight: '500', color: palette.textPrimary }}>
            Keep session for 30 days
          </Text>
          <Switch
            value={rememberMe}
            onValueChange={setRememberMe}
            trackColor={{ false: palette.borderStrong, true: palette.brand }}
          />
        </View>

        <Button
          disabled={!consent}
          label="Continue with demo profile"
          onPress={() => {
            startSession({ rememberMe })
            router.push('/role')
          }}
        />
      </View>

      <Muted>Live phone OTP and Google sign-in connect via the Roomsetu backend API.</Muted>
    </Screen>
  )
}
