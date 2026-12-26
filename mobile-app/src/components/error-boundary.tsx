import React, { Component, type ErrorInfo, type ReactNode } from 'react'
import { Pressable, Text, View } from 'react-native'
import { themeColors } from '../../../shared/theme/tokens'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Error details intentionally suppressed from production logs.
  }

  private reset = () => {
    this.setState({ hasError: false })
  }

  render() {
    if (this.state.hasError) {
      const p = themeColors.light
      return (
        <View
          accessibilityRole="alert"
          style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            padding: 24,
            backgroundColor: p.canvas,
            gap: 12,
          }}
        >
          <Text style={{ fontSize: 20, fontWeight: '700', color: p.textPrimary, textAlign: 'center' }}>
            Something went wrong
          </Text>
          <Text style={{ fontSize: 14, color: p.textSecondary, textAlign: 'center', lineHeight: 20 }}>
            An unexpected error occurred. Tap below to try loading this screen again.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={this.reset}
            style={({ pressed }) => ({
              marginTop: 8,
              backgroundColor: pressed ? p.brandPressed : p.brand,
              paddingHorizontal: 24,
              minHeight: 46,
              borderRadius: 12,
              justifyContent: 'center',
            })}
          >
            <Text style={{ fontWeight: '600', fontSize: 15, color: p.brandOnPrimary }}>Try again</Text>
          </Pressable>
        </View>
      )
    }

    return this.props.children
  }
}
