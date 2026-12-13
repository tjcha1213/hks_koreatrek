import type { ExpressionSpecification, StyleSpecification } from "maplibre-gl";

export const BASEMAP_ROOT =
  "https://basemaps.arcgis.com/arcgis/rest/services/World_Basemap_v2/VectorTileServer";
export const MAP_ATTRIBUTION =
  "Tiles &copy; Esri &mdash; Esri, HERE, Garmin, OpenStreetMap contributors, and the GIS User Community";

// Some features put Korean in _name_global when no translation exists.
// Keep English/romanized labels; omit untranslated labels rather than showing Korean.
export const englishLabel: ExpressionSpecification = [
  "let",
  "label",
  [
    "slice",
    [
      "to-string",
      [
        "coalesce",
        ["get", "_name_en"],
        ["get", "_name_global"],
        ["get", "_name"],
        "",
      ],
    ],
    0,
    80,
  ],
  [
    "case",
    [
      "all",
      ...Array.from(
        { length: 80 },
        (_, i) =>
          [
            "<",
            ["slice", ["var", "label"], i, i + 1],
            "\u007f",
          ] as ExpressionSpecification,
      ),
    ],
    ["var", "label"],
    "",
  ],
];

export function englishMapStyle(style: StyleSpecification): StyleSpecification {
  return {
    ...style,
    glyphs: `${BASEMAP_ROOT}/resources/fonts/{fontstack}/{range}.pbf`,
    sprite: `${BASEMAP_ROOT}/resources/sprites/sprite`,
    sources: {
      esri: {
        type: "vector",
        tiles: [`${BASEMAP_ROOT}/tile/{z}/{y}/{x}.pbf`],
        minzoom: 0,
        maxzoom: 16,
        attribution: MAP_ATTRIBUTION,
      },
    },
    layers: style.layers.map((layer) =>
      layer.type === "symbol" && layer.layout?.["text-field"]
        ? { ...layer, layout: { ...layer.layout, "text-field": englishLabel } }
        : layer,
    ),
  };
}
