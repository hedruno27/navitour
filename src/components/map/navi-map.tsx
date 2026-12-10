import { useImperativeHandle, useMemo, useRef, type ComponentRef, type Ref } from 'react';
import { StyleSheet, View, type DimensionValue } from 'react-native';

import { mapbox } from '@/services/mapbox';
import { colors, mapStyle } from '@/theme/tokens';
import type { Coord, RouteGeometry } from '@/types/geo';

import { Icon, type IconName } from '../icon/icon';
import { BusinessPin } from './business-pin';
import { MapPlaceholder } from './map-placeholder';
import { RouteOverlayPlaceholder } from './route-overlay-placeholder';

export type MapPin = {
  id: string;
  coordinate: Coord;
  icon: IconName;
  label: string;
  selected?: boolean;
  onPress?: () => void;
};

export type NaviMapHandle = {
  /** Centra la cámara en el usuario (o en `center` si no hay GPS). */
  recenter: () => void;
};

export type NaviMapProps = {
  center: Coord;
  zoom?: number;
  /** Posición del usuario, si hay GPS. */
  userCoord?: Coord;
  showUser?: boolean;
  pins?: MapPin[];
  route?: { geometry: RouteGeometry; destination: Coord };
  /** Atenuar el mapa (ficha de negocio). */
  dimmed?: boolean;
  /** Alto de la hoja inferior: la cámara deja ese espacio libre abajo. */
  bottomInset?: number;
  /** Espacio libre arriba al encuadrar (buscador flotante). Por defecto 150. */
  topInset?: number;
  ref?: Ref<NaviMapHandle>;
};

/**
 * Mapa de la app. Con Mapbox disponible (development build) dibuja el mapa real con las capas
 * de `mapStyle`; en Expo Go y en web usa el mapa provisional con la misma interfaz.
 */
export function NaviMap(props: NaviMapProps) {
  return mapbox ? <MapboxMap {...props} /> : <FallbackMap {...props} />;
}

const TOP_UI = 150; // buscador / avisos que flotan arriba

function MapboxMap({
  center,
  zoom = 15,
  userCoord,
  showUser,
  pins,
  route,
  dimmed,
  bottomInset = 0,
  topInset = TOP_UI,
  ref,
}: NaviMapProps) {
  const M = mapbox!;
  const camera = useRef<ComponentRef<typeof M.Camera>>(null);

  useImperativeHandle(ref, () => ({
    recenter: () =>
      camera.current?.setCamera({ centerCoordinate: userCoord ?? center, zoomLevel: zoom, animationDuration: 600 }),
  }));

  const shapes = useMemo(() => (route ? routeShapes(route.geometry) : null), [route]);
  const bounds = useMemo(() => {
    if (!route) return undefined;
    const all = [...route.geometry.walkToBoard, ...route.geometry.ride, ...route.geometry.walkToDestination];
    const lngs = all.map((c) => c[0]);
    const lats = all.map((c) => c[1]);
    return {
      ne: [Math.max(...lngs), Math.max(...lats)] as Coord,
      sw: [Math.min(...lngs), Math.min(...lats)] as Coord,
      paddingTop: topInset,
      paddingBottom: bottomInset + 40,
      paddingLeft: 48,
      paddingRight: 48,
    };
  }, [route, bottomInset, topInset]);

  const ornament = { bottom: bottomInset + 8, left: 8 };

  return (
    <View style={StyleSheet.absoluteFill}>
      <M.MapView
        style={StyleSheet.absoluteFill}
        styleURL={M.StyleURL.Light}
        scaleBarEnabled={false}
        compassEnabled={false}
        logoPosition={ornament}
        attributionPosition={{ bottom: bottomInset + 8, right: 8 }}>
        <M.Camera
          ref={camera}
          defaultSettings={{ centerCoordinate: center, zoomLevel: zoom }}
          {...(bounds
            ? { bounds, animationDuration: 500 }
            : { padding: { paddingTop: topInset, paddingBottom: bottomInset }, animationDuration: 300 })}
        />

        {showUser && <M.LocationPuck pulsing={{ isEnabled: true, color: mapStyle.userDot.color }} />}

        {shapes && (
          <>
            <M.ShapeSource id="walk" shape={shapes.walk}>
              <M.LineLayer
                id="walk-line"
                style={{
                  lineColor: mapStyle.walk.color,
                  lineWidth: mapStyle.walk.width,
                  lineDasharray: [...mapStyle.walk.dash],
                  lineCap: 'round',
                }}
              />
            </M.ShapeSource>
            <M.ShapeSource id="ride" shape={shapes.ride}>
              <M.LineLayer
                id="ride-casing"
                style={{
                  lineColor: mapStyle.rideLine.casingColor,
                  lineWidth: mapStyle.rideLine.casingWidth,
                  lineJoin: 'round',
                  lineCap: 'round',
                }}
              />
              <M.LineLayer
                id="ride-line"
                aboveLayerID="ride-casing"
                style={{ lineColor: mapStyle.rideLine.color, lineWidth: mapStyle.rideLine.width, lineJoin: 'round', lineCap: 'round' }}
              />
            </M.ShapeSource>
            <M.ShapeSource id="stops" shape={shapes.stops}>
              <M.CircleLayer
                id="stops-circle"
                aboveLayerID="ride-line"
                style={{
                  circleRadius: ['case', ['get', 'end'], 7, 4.5],
                  circleColor: colors.surface,
                  circleStrokeColor: colors.navy900,
                  circleStrokeWidth: ['case', ['get', 'end'], 4, 2.5],
                }}
              />
            </M.ShapeSource>
            <M.MarkerView coordinate={route!.destination} anchor={{ x: 0.5, y: 1 }} allowOverlap>
              <View style={styles.destination} aria-hidden>
                <Icon name="pin" size="lg" color={colors.navy900} fill={colors.teal400} />
              </View>
            </M.MarkerView>
          </>
        )}

        {pins?.map((pin) => (
          <M.MarkerView key={pin.id} coordinate={pin.coordinate} anchor={{ x: 0.5, y: 1 }} allowOverlap>
            <BusinessPin {...pin} style={styles.inMarker} />
          </M.MarkerView>
        ))}
      </M.MapView>
      {dimmed && <View style={styles.dim} pointerEvents="none" />}
    </View>
  );
}

function routeShapes(g: RouteGeometry) {
  const last = g.stops.length - 1;
  return {
    walk: {
      type: 'Feature' as const,
      properties: {},
      geometry: { type: 'MultiLineString' as const, coordinates: [g.walkToBoard, g.walkToDestination] },
    },
    ride: {
      type: 'Feature' as const,
      properties: {},
      geometry: { type: 'LineString' as const, coordinates: g.ride },
    },
    stops: {
      type: 'FeatureCollection' as const,
      features: g.stops.map((c, i) => ({
        type: 'Feature' as const,
        properties: { end: i === 0 || i === last },
        geometry: { type: 'Point' as const, coordinates: c },
      })),
    },
  };
}

// PROVISIONAL (Expo Go / web): posiciones fijas de los pines sobre el dibujo.
const PIN_POSITIONS: { top: DimensionValue; left: DimensionValue }[] = [
  { top: '30%', left: '62%' },
  { top: '22%', left: '18%' },
];

function FallbackMap({ showUser, pins, route, dimmed }: NaviMapProps) {
  return (
    <View style={StyleSheet.absoluteFill}>
      <MapPlaceholder showUser={!!showUser && !route} />
      {route && <RouteOverlayPlaceholder stopCount={route.geometry.stops.length} />}
      {dimmed && <View style={styles.dim} pointerEvents="none" />}
      {pins?.map((pin, i) => (
        <BusinessPin
          key={pin.id}
          {...pin}
          style={pin.selected ? styles.selectedFallback : PIN_POSITIONS[i % PIN_POSITIONS.length]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  dim: { ...StyleSheet.absoluteFill, backgroundColor: colors.navy900, opacity: 0.18 },
  inMarker: { position: 'relative' },
  selectedFallback: { top: '18%', left: '52%' },
  destination: { alignItems: 'center' },
});
