import { createElement, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  StaticMapBackdrop,
  type LocationMapBackdropProps,
} from './StaticMapBackdrop';
import { MAPBOX_ACCESS_TOKEN } from './mapboxConfig';
import { buildMapboxHtml } from './mapboxHtml';

const DEFAULT_ADDRESS = 'Finding address…';

type MapMessage = {
  source?: string;
  type?: string;
  value?: string;
  coordinates?: string;
};

export function LocationMapBackdrop({
  mode,
  onPositionChange,
  onStationSelect,
}: LocationMapBackdropProps) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [address, setAddress] = useState(DEFAULT_ADDRESS);
  const html = useMemo(
    () => buildMapboxHtml({ token: MAPBOX_ACCESS_TOKEN, mode }),
    [mode]
  );

  useEffect(() => {
    const handleMessage = (event: MessageEvent<MapMessage>) => {
      const data = event.data;
      if (!data || data.source !== 'xendbox-map') return;

      if (data.type === 'position' && typeof data.value === 'string') {
        setAddress(data.value);
        onPositionChange?.(data.value);
      }

      if (data.type === 'station' && typeof data.value === 'string') {
        onStationSelect?.(data.value);
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [onPositionChange, onStationSelect]);

  if (!MAPBOX_ACCESS_TOKEN) {
    return (
      <StaticMapBackdrop
        mode={mode}
        onPositionChange={onPositionChange}
        onStationSelect={onStationSelect}
      />
    );
  }

  const recenter = () => {
    setAddress(DEFAULT_ADDRESS);
    iframeRef.current?.contentWindow?.postMessage(
      { source: 'xendbox-host', type: 'recenter' },
      '*'
    );
  };

  return (
    <View style={styles.root} testID="location-map">
      {createElement('iframe', {
        ref: iframeRef,
        srcDoc: html,
        title: 'Interactive Mapbox map',
        scrolling: 'no',
        'data-testid': 'location-map-iframe',
        style: {
          border: 0,
          height: '100%',
          inset: 0,
          position: 'absolute',
          touchAction: 'none',
          width: '100%',
          zIndex: 0,
        },
      })}

      <View pointerEvents="none" style={styles.mapHint}>
        <Text style={styles.mapHintText}>
          {mode === 'station'
            ? 'Tap a marker to choose a station'
            : 'Drag map or tap to set'}
        </Text>
      </View>

      <Pressable
        accessibilityLabel="Recenter map"
        accessibilityRole="button"
        onPress={recenter}
        style={styles.recenter}
        testID="location-map-recenter"
      >
        <Text style={styles.recenterText}>◎</Text>
      </Pressable>

      {mode === 'address' ? (
        <View pointerEvents="none" style={styles.addressBubble}>
          <Text numberOfLines={2} style={styles.addressText}>
            {address}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: '#e9eef2',
  },
  mapHint: {
    alignSelf: 'center',
    backgroundColor: 'rgba(255,255,255,0.94)',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 8,
    position: 'absolute',
    top: 12,
    zIndex: 1,
  },
  mapHintText: {
    color: '#4c5863',
    fontSize: 12,
  },
  recenter: {
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 22,
    elevation: 3,
    height: 44,
    justifyContent: 'center',
    position: 'absolute',
    right: 18,
    top: 12,
    width: 44,
    zIndex: 1,
  },
  recenterText: {
    color: '#1769ff',
    fontSize: 25,
  },
  addressBubble: {
    backgroundColor: 'rgba(255,255,255,0.94)',
    borderRadius: 10,
    left: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
    position: 'absolute',
    right: 16,
    top: 58,
    zIndex: 1,
  },
  addressText: {
    color: '#1f2937',
    fontSize: 12,
    lineHeight: 17,
  },
});
