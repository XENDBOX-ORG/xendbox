import {
  MAPBOX_ADDRESS_CENTER,
  MAPBOX_STATIONS,
} from './mapboxConfig';

export type MapboxMapOptions = {
  token: string;
  mode: 'address' | 'station';
};

const MAPBOX_CSS =
  'https://api.mapbox.com/mapbox-gl-js/v3.9.0/mapbox-gl.css';
const MAPBOX_SCRIPT =
  'https://api.mapbox.com/mapbox-gl-js/v3.9.0/mapbox-gl.js';

function safeJson(value: unknown) {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}

/**
 * A self-contained Mapbox GL page. Kept as a string so the same map can be
 * used by the web iframe and, later, a native WebView.
 */
export function buildMapboxHtml({ token, mode }: MapboxMapOptions) {
  return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
    <link href="${MAPBOX_CSS}" rel="stylesheet" />
    <style>
      html, body { margin: 0; width: 100%; height: 100%; overflow: hidden; background: #e9eef2; }
      #map { position: absolute; inset: 0; }
      .station-marker {
        align-items: center;
        background: #ffffff;
        border: 0;
        border-radius: 14px;
        box-shadow: 0 5px 18px rgba(15, 23, 42, 0.2);
        color: #1f2937;
        cursor: pointer;
        display: flex;
        font: 600 11px/1.2 Inter, -apple-system, BlinkMacSystemFont, sans-serif;
        gap: 6px;
        padding: 7px 10px;
        white-space: nowrap;
      }
      .station-marker::before {
        background: #ff6a00;
        border-radius: 999px;
        content: '';
        display: block;
        height: 8px;
        width: 8px;
      }
      .mapboxgl-ctrl-attrib { font-size: 9px; }
      .mapboxgl-ctrl-logo { opacity: 0.7; }
      .map-loading {
        align-items: center;
        background: #e9eef2;
        color: #4c5863;
        display: flex;
        font: 500 13px/1.5 Inter, -apple-system, BlinkMacSystemFont, sans-serif;
        inset: 0;
        justify-content: center;
        position: absolute;
        z-index: 1;
      }
      .map-error {
        align-items: center;
        color: #4c5863;
        display: flex;
        font: 500 13px/1.5 Inter, -apple-system, BlinkMacSystemFont, sans-serif;
        height: 100%;
        justify-content: center;
        padding: 24px;
        text-align: center;
      }
    </style>
  </head>
  <body>
    <div id="map"></div>
    <div id="map-loading" class="map-loading">Loading map…</div>
    <script src="${MAPBOX_SCRIPT}"></script>
    <script>
      (function () {
        var token = ${safeJson(token)};
        var mode = ${safeJson(mode)};
        var stations = ${safeJson(MAPBOX_STATIONS)};
        var center = ${safeJson(MAPBOX_ADDRESS_CENTER)};
        var startCenter = mode === 'address'
          ? { lng: center.lng, lat: center.lat - 0.025 }
          : center;
        var mapNode = document.getElementById('map');

        function hideLoading() {
          var loading = document.getElementById('map-loading');
          if (loading && loading.parentNode) loading.parentNode.removeChild(loading);
        }

        function showError(message) {
          hideLoading();
          mapNode.className = 'map-error';
          mapNode.textContent = message;
        }

        if (!window.mapboxgl) {
          showError('The interactive map could not load. Check your connection.');
          return;
        }

        mapboxgl.accessToken = token;

        var map;
        try {
          map = new mapboxgl.Map({
            container: 'map',
            style: 'mapbox://styles/mapbox/streets-v12',
            center: [startCenter.lng, startCenter.lat],
            zoom: mode === 'address' ? 12.6 : 6.2,
            attributionControl: true,
          });
        } catch (error) {
          showError('The interactive map could not start.');
          return;
        }

        map.dragRotate.disable();
        map.touchZoomRotate.disableRotation();
        map.on('load', hideLoading);

        function send(message) {
          if (window.ReactNativeWebView) {
            window.ReactNativeWebView.postMessage(JSON.stringify(message));
            return;
          }
          window.parent.postMessage(message, '*');
        }

        function formatPosition(lngLat) {
          if (
            !lngLat ||
            !Number.isFinite(lngLat.lat) ||
            !Number.isFinite(lngLat.lng)
          ) {
            return null;
          }
          return lngLat.lat.toFixed(5) + ', ' + lngLat.lng.toFixed(5);
        }

        var geocodeSequence = 0;

        function sendPosition(lngLat) {
          var coordinates = formatPosition(lngLat);
          if (!coordinates) return;

          var sequence = ++geocodeSequence;
          var geocodeUrl =
            'https://api.mapbox.com/geocoding/v5/mapbox.places/' +
            lngLat.lng + ',' + lngLat.lat +
            '.json?access_token=' + encodeURIComponent(token) +
            '&limit=1&language=en&types=address,place,locality,neighborhood,poi';

          fetch(geocodeUrl)
            .then(function (response) {
              return response.ok ? response.json() : null;
            })
            .then(function (data) {
              if (sequence !== geocodeSequence) return;
              var feature = data && data.features && data.features[0];
              var address = feature && (feature.place_name || feature.text);
              send({
                source: 'xendbox-map',
                type: 'position',
                value: address || coordinates,
                coordinates: coordinates,
              });
            })
            .catch(function () {
              if (sequence !== geocodeSequence) return;
              send({
                source: 'xendbox-map',
                type: 'position',
                value: coordinates,
                coordinates: coordinates,
              });
            });
        }

        function emitPosition(lngLat) {
          sendPosition(lngLat);
        }

        function fitStationBounds(duration) {
          var bounds = new mapboxgl.LngLatBounds();
          stations.forEach(function (station) {
            bounds.extend([station.lng, station.lat]);
          });

          var mapHeight = window.innerHeight || 844;
          map.fitBounds(bounds, {
            padding: {
              top: 32,
              right: 110,
              bottom: Math.max(220, Math.round(mapHeight * 0.62)),
              left: 110,
            },
            maxZoom: 12,
            duration: duration || 0,
          });
        }

        var marker = null;

        if (mode === 'address') {
          marker = new mapboxgl.Marker({
            color: '#1769ff',
            draggable: true,
          })
            .setLngLat([center.lng, center.lat])
            .addTo(map);

          marker.on('dragend', function () {
            emitPosition(marker.getLngLat());
          });

          map.on('click', function (event) {
            marker.setLngLat(event.lngLat);
            emitPosition(event.lngLat);
          });

          sendPosition({ lat: center.lat, lng: center.lng });
        } else {
          stations.forEach(function (station) {
            var element = document.createElement('button');
            element.type = 'button';
            element.className = 'station-marker';
            element.textContent = station.label;
            element.setAttribute('aria-label', station.label);
            element.addEventListener('click', function (event) {
              event.preventDefault();
              event.stopPropagation();
              send({ source: 'xendbox-map', type: 'station', value: station.label });
            });

            new mapboxgl.Marker({ element: element, anchor: 'bottom' })
              .setLngLat([station.lng, station.lat])
              .addTo(map);
          });

          map.on('load', function () {
            fitStationBounds(0);
          });
        }

        window.addEventListener('message', function (event) {
          var data = event.data;
          if (!data || data.source !== 'xendbox-host' || data.type !== 'recenter') return;

          if (mode === 'station') {
            fitStationBounds(450);
            return;
          }

          map.flyTo({
            center: [startCenter.lng, startCenter.lat],
            zoom: 12.6,
            duration: 450,
          });
          if (marker) {
            marker.setLngLat([center.lng, center.lat]);
            emitPosition({ lat: center.lat, lng: center.lng });
          }
        });

        map.on('error', function (event) {
          if (!map.loaded() && event && event.error) {
            showError('The interactive map could not load. Check the Mapbox token.');
          }
        });
      })();
    </script>
  </body>
</html>`;
}
