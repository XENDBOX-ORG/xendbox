import { useRef, useState } from 'react';
import { PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

export type LocationMapBackdropProps = {
  mode: 'address' | 'station';
  onPositionChange?: (position: string) => void;
  onStationSelect?: (station: string) => void;
};

export const MAP_STATIONS = [
  { label: 'Lagos | Luxx wash', x: 76, y: 25 },
  { label: 'Abuja | Mallam Umar super store', x: 25, y: 40 },
  { label: 'Abuja | Ngozi’s provisions', x: 68, y: 58 },
];

/** Lightweight interactive street map canvas shown behind the location drawer. */
export function StaticMapBackdrop({
  mode,
  onPositionChange,
  onStationSelect,
}: LocationMapBackdropProps) {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [coordinates, setCoordinates] = useState('9.0765, 7.3986');
  const start = useRef({ x: 0, y: 0 });
  const responder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, gesture) =>
        Math.abs(gesture.dx) > 3 || Math.abs(gesture.dy) > 3,
      onPanResponderGrant: (_, gesture) => {
        start.current = { x: gesture.x0, y: gesture.y0 };
      },
      onPanResponderMove: (_, gesture) => {
        setOffset({ x: gesture.dx * 0.22, y: gesture.dy * 0.22 });
      },
      onPanResponderRelease: (_, gesture) => {
        if (Math.abs(gesture.dx) < 8 && Math.abs(gesture.dy) < 8) {
          const lat = (9.0765 - (start.current.y - 360) / 100000).toFixed(4);
          const lng = (7.3986 + (start.current.x - 190) / 100000).toFixed(4);
          const next = `${lat}, ${lng}`;
          setCoordinates(next);
          onPositionChange?.(next);
        } else {
          setOffset({ x: gesture.dx * 0.22, y: gesture.dy * 0.22 });
          const next = `${(9.0765 + gesture.dy / 100000).toFixed(4)}, ${(7.3986 - gesture.dx / 100000).toFixed(4)}`;
          setCoordinates(next);
          onPositionChange?.(next);
        }
      },
    })
  ).current;

  const recenter = () => {
    setOffset({ x: 0, y: 0 });
    setCoordinates('9.0765, 7.3986');
    onPositionChange?.('9.0765, 7.3986');
  };

  return (
    <View
      style={styles.root}
      {...responder.panHandlers}
      onTouchEnd={(event) => {
        if (mode !== 'address') return;
        const { locationX, locationY } = event.nativeEvent;
        const next = `${(9.0765 - (locationY - 360) / 100000).toFixed(4)}, ${(7.3986 + (locationX - 190) / 100000).toFixed(4)}`;
        setCoordinates(next);
        onPositionChange?.(next);
      }}
      testID="location-map"
    >
      <Svg height="100%" width="100%" viewBox="0 0 390 800" preserveAspectRatio="xMidYMid slice">
        <Rect width="390" height="800" fill="#f2f3f5" />
        <Path d="M0 90 L390 520 M-50 215 L350 800 M20 800 L300 0 M180 850 L390 190 M0 430 L390 270" stroke="#d2dce6" strokeWidth="2" />
        <Path d="M-60 640 C70 540 80 450 190 430 S320 500 450 360 M-30 300 C80 350 100 280 200 300 S310 270 420 190" stroke="#83a7c3" strokeWidth="10" fill="none" />
        <Path d="M-30 100 L420 100 M-30 160 L420 160 M-30 220 L420 220 M-30 360 L420 360 M-30 510 L420 510 M-30 590 L420 590 M50 -30 L50 830 M120 -30 L120 830 M270 -30 L270 830 M340 -30 L340 830" stroke="#d2dce6" strokeWidth="1.5" transform={`translate(${offset.x} ${offset.y})`} />
        {mode === 'station' ? MAP_STATIONS.map((station) => (
          <Circle key={station.label} cx={station.x * 3.9} cy={station.y * 8} r="10" fill="#f28b2e" stroke="#fff" strokeWidth="3" />
        )) : null}
      </Svg>
      <View pointerEvents="none" style={styles.labels}>
        <Text style={[styles.place, { top: '19%', left: '8%' }]}>Wuse II</Text>
        <Text style={[styles.place, { top: '38%', right: '7%' }]}>Maitama</Text>
        <Text style={[styles.place, { top: '64%', left: '12%' }]}>Garki</Text>
        <Text style={[styles.place, { top: '79%', right: '9%' }]}>Central Area</Text>
      </View>
      {mode === 'station' ? MAP_STATIONS.map((station) => (
        <Pressable
          key={station.label}
          accessibilityRole="button"
          accessibilityLabel={`Show ${station.label} on map`}
          onPress={() => onStationSelect?.(station.label)}
          style={[styles.stationMarker, { left: `${station.x}%`, top: `${station.y}%` }]}
        >
          <Text style={styles.stationMarkerText}>● {station.label}</Text>
        </Pressable>
      )) : (
        <View pointerEvents="none" style={styles.pinWrap}>
          <View style={styles.pinHalo} />
          <View style={styles.pin} />
        </View>
      )}
      <View style={styles.mapHint} pointerEvents="none">
        <Text style={styles.mapHintText}>{mode === 'station' ? 'Tap a marker to choose a station' : 'Drag map to adjust the pin'}</Text>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel="Recenter map" onPress={recenter} style={styles.recenter}>
        <Text style={styles.recenterText}>◎</Text>
      </Pressable>
      <View pointerEvents="none" style={styles.coordinates}><Text style={styles.coordinatesText}>{coordinates}</Text></View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: '#f2f3f5' },
  labels: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  place: { color: '#547081', fontSize: 13, fontWeight: '600', position: 'absolute' },
  pinWrap: { alignItems: 'center', justifyContent: 'center', left: '50%', position: 'absolute', top: '39%' },
  pinHalo: { backgroundColor: 'rgba(28, 100, 242, 0.18)', borderRadius: 32, height: 64, position: 'absolute', width: 64 },
  pin: { backgroundColor: '#1769ff', borderColor: '#fff', borderRadius: 12, borderWidth: 3, height: 24, width: 24 },
  stationMarker: { backgroundColor: '#fff', borderRadius: 12, elevation: 3, paddingHorizontal: 8, paddingVertical: 5, position: 'absolute' },
  stationMarkerText: { color: '#282828', fontSize: 10, fontWeight: '600' },
  mapHint: { alignSelf: 'center', backgroundColor: 'rgba(255,255,255,0.94)', borderRadius: 18, paddingHorizontal: 14, paddingVertical: 8, position: 'absolute', top: 56 },
  mapHintText: { color: '#4c5863', fontSize: 12 },
  recenter: { alignItems: 'center', backgroundColor: '#fff', borderRadius: 22, elevation: 3, height: 44, justifyContent: 'center', position: 'absolute', right: 18, top: 112, width: 44 },
  recenterText: { color: '#1769ff', fontSize: 25 },
  coordinates: { alignSelf: 'center', backgroundColor: 'rgba(255,255,255,0.9)', borderRadius: 8, bottom: 12, paddingHorizontal: 10, paddingVertical: 6, position: 'absolute' },
  coordinatesText: { color: '#4c5863', fontSize: 11 },
});
