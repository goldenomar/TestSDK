/**
 * Test App using TarqiaLBSDK
 * This version is defensive: it tolerates missing/undefined SDK exports.
 */

import React, { useEffect } from 'react';
import { ActivityIndicator, SafeAreaView, StatusBar, StyleSheet, View, Text } from 'react-native';
import Toast from 'react-native-toast-message';
import { QueryClientProvider } from '@tanstack/react-query';
import { I18nextProvider } from 'react-i18next';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';

// Import from tarqialbsdk main entry (single entry avoids Metro subpath export issues)
import * as SDK from 'tarqialbsdk';
import {
  Router,
  store,
  persistor,
  queryClient,
  COLORS,
  toastConfig,
  ErrorBoundary,
} from 'tarqialbsdk';
import i18n from 'tarqialbsdk/i18n';

// Debug: capture what the SDK actually exports (shown on-screen if Router is missing)
const SDK_KEYS = typeof SDK === 'object' ? Object.keys(SDK).filter(k => !k.startsWith('_')) : [];
const routerFromNamespace = typeof SDK === 'object' && 'Router' in SDK ? (SDK as { Router?: unknown }).Router : undefined;
const DEBUG_SUMMARY = {
  exportCount: SDK_KEYS.length,
  exportNames: SDK_KEYS.length ? SDK_KEYS.slice(0, 30).join(', ') + (SDK_KEYS.length > 30 ? '…' : '') : '(none)',
  routerNamed: typeof Router,
  routerFromStar: typeof routerFromNamespace,
  store: typeof store,
  persistor: typeof persistor,
};

function App(): React.JSX.Element {
  useEffect(() => {
    // Any initialization code
  }, []);

  const EB = (ErrorBoundary as React.ComponentType<{ children: React.ReactNode }>) | undefined;
  // Explicit function check: debug showed Router is a function, so use it when typeof is 'function'
  const RouterComponent =
    typeof Router === 'function'
      ? (Router as React.ComponentType)
      : typeof routerFromNamespace === 'function'
        ? (routerFromNamespace as React.ComponentType)
        : null;
  const colors = (COLORS as { transparent?: string }) || {};
  const transparent = colors.transparent ?? 'transparent';

  const content = RouterComponent ? (
    <QueryClientProvider client={queryClient}>
      <RouterComponent />
    </QueryClientProvider>
  ) : (
    <View style={styles.fallback}>
      <Text style={styles.fallbackTitle}>Router is undefined</Text>
      <Text style={styles.fallbackText}>
        The SDK did not export a valid `Router` component. Check your tarqialbsdk build/obfuscation.
      </Text>
      <Text style={styles.debugTitle}>Debug (on-screen)</Text>
      <Text style={styles.debugText}>Exports: {DEBUG_SUMMARY.exportCount} names</Text>
      <Text style={styles.debugText}>Router (named): {DEBUG_SUMMARY.routerNamed}</Text>
      <Text style={styles.debugText}>Router (from *): {DEBUG_SUMMARY.routerFromStar}</Text>
      <Text style={styles.debugText}>store: {DEBUG_SUMMARY.store} | persistor: {DEBUG_SUMMARY.persistor}</Text>
      <Text style={[styles.debugText, styles.debugScroll]} selectable>
        {DEBUG_SUMMARY.exportNames}
      </Text>
    </View>
  );

  const tree = (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={transparent} />
      <I18nextProvider i18n={i18n}>
        <Provider store={store as any}>
          <PersistGate loading={<ActivityIndicator />} persistor={persistor as any}>
            {content}
          </PersistGate>
        </Provider>
      </I18nextProvider>
      <Toast config={(toastConfig as any) || {}} />
    </SafeAreaView>
  );

  // Wrap with SDK ErrorBoundary only if it exists
  return EB ? <EB>{tree}</EB> : tree;
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  fallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  fallbackTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'center',
  },
  fallbackText: {
    fontSize: 14,
    textAlign: 'center',
    color: '#666',
  },
  debugTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 24,
    marginBottom: 8,
    color: '#333',
  },
  debugText: {
    fontSize: 12,
    textAlign: 'left',
    color: '#444',
    marginVertical: 2,
    fontFamily: 'monospace',
  },
  debugScroll: {
    marginTop: 8,
    maxHeight: 120,
  },
});

export default App;
