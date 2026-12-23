# Casa Next Community

A responsive, standalone Home Assistant dashboard with automatically discovered rooms, device-specific product illustrations, state-aware animated GIFs, a rotatable schematic 3D floor plan, energy monitoring and native camera cards.

**Public beta 1.0.0-beta.1 — not yet listed in the Marketplace.** Built and tested against simulated Home Assistant states; real-world testing on HA 2026.11+ is needed before a stable release.

[Italiano](#italiano) · [Configuration](#configuration) · [Privacy and safety](#privacy-and-safety)

![Casa Next Community - Dashboard](docs/home.png)
![Example schematic 3D model rendered by the floor-plan engine, not a real home](docs/example-floorplan.png)

![Illustrative device artwork bundled with the dashboard](docs/device-artwork.jpg)

## Features

- Home Assistant area/entity/device registry discovery; manually assign devices to rooms.
- Light entities are detected automatically; select switches that really operate lights in Settings.
- Blinds, shades and shutters; explicitly configured radiator valve positions; thermostat details.
- Eleven built-in device illustrations and four state-dependent GIFs. No external fonts, assets or image service are needed. Respects reduced-motion preferences.
- Schematic rotatable 3D floor plan, top-down and wireframe modes, zoom, room selection and appliance controls. A custom geometry can be provided in YAML.
- Power, daily/monthly consumption and optional cost estimates when the appropriate sensors and rates have been configured.
- Native Home Assistant camera entities; snapshot entities are excluded and ambiguous cameras require explicit selection.
- Local light/dark theme, English and Italian, persistent notifications.

## Install

Recommended: install the repository as a custom **Dashboard** repository in Home Assistant Marketplace. After the repository has been published, enter its GitHub URL in Settings → Marketplace → Custom repositories, select Dashboard, and install Casa Next Community. Reload the frontend.

Add a custom card to a new **Panel** dashboard view:

```yaml
type: custom:casa-next-community
```

For manual installation, place `dist/casa-next.js` in the Home Assistant configuration folder's `www` directory and register the URL `/local/casa-next.js` as a JavaScript module under dashboard resources. Then use the same custom card type. Do not register both a manual and Marketplace resource for the same public card.

The public custom-element name differs from the private version; your existing personal dashboard is not replaced.

## Configuration

Automatic mode uses the areas already configured in HA. Entity data and controls are loaded from the signed-in HA instance. Without areas, recognized devices remain under Unassigned devices. Configure actual areas in HA or set `rooms` and `room_entities`.

All overrides below are optional. Entity IDs are fictional examples; substitute your own. The `id` of a room normally matches its actual HA area ID.

```yaml
type: custom:casa-next-community
language: en         # en or it; otherwise follows Home Assistant
theme: light
profile: main        # browser-local preference namespace
weather_entity: weather.example
currency: EUR
energy_price: 0.25
monthly_fixed_cost: 12

extra_lights:
  - switch.example_lamp
covers:
  - cover.example_blind
valves:
  - number.example_radiator_valve_position
cameras:
  - camera.example_front_live

rooms:
  - id: kitchen
    name: Kitchen
    area_id: kitchen
    type: kitchen
  - id: utility
    name: Utility room
    area_id: utility
    type: bathroom

room_entities:
  kitchen:
    - light.example_kitchen
  utility:
    - switch.example_lamp

room_temperatures:
  kitchen: sensor.example_room_temperature

auto_appliances: true
appliances:
  - id: washer
    name: Washing machine
    kind: lavatrice
    room: utility
    power: sensor.example_washer_power
    today: sensor.example_washer_daily
    month: sensor.example_washer_monthly
    switch: switch.example_washer_plug   # optional, user-confirmed mapping

floorplan:
  rooms:
    - {id: kitchen, x: 0, y: 0, w: 5.6, h: 4.85, finish: wood, type: kitchen}
    - {id: utility, x: 0, y: 4.85, w: 3, h: 2.8, finish: tile, type: bathroom}
```

### Device detection and configuration

| Type | Discovery | Override |
| --- | --- | --- |
| Light | Native light entities | extra_lights or Settings for selected switches |
| Blind/cover | Shutter, blind, shade, curtain, awning classes | covers |
| Radiator valve | Named radiator/TRV number, 0 to 100 range | valves |
| Thermostat | climate entities | HA area or room_entities |
| Appliance | A single recognizable W/kW power meter per kind and room | appliances |
| Camera | One stream per known device group if unambiguous | cameras |
| Room temperature | A single clearly named ambient temperature sensor | room_temperatures |
| Weather/outdoor | A unique weather entity | weather_entity, outdoor_temperature, outdoor_humidity |

Garage doors, gates and door covers are excluded. The card does not try to control generic valve domains or arbitrary switches. Unclassified appliances can use an ordinary device icon. Recognized media kinds: `frigorifero` (fridge), `forno` (oven), `lavastoviglie` (dishwasher), `scaldabagno` (water heater), `lavatrice` (washer), `asciugatrice` (dryer). Meter units must be W or kW for power, and Wh, kWh, or MWh for energy. A daily/monthly energy entity must already represent that period: the card does not calculate the period from a cumulative meter.

Automatic appliance detection is read-only. Plug control is only available for explicitly configured switch entities, and switching off asks for confirmation. Multiple potentially duplicate power meters in one room are intentionally skipped unless configured.

Optional rates can be literal numbers or supplied by `energy_price_entity` and `monthly_fixed_cost_entity`. Currency defaults to Home Assistant's configured currency, if available. Cost estimates cover monitored appliances only, not the full electricity bill unless every required meter and rate is configured.

### Floor plan

Without custom geometry, Casa Next arranges detected areas in schematic separate rectangles. **This is not a detection of the real architectural layout.** Specify the coordinates and size of each room in `floorplan.rooms` to match your own floor plan. These are abstract model units, not necessarily meters. Allowed finish styles are wood, tile, outdoor, garage. Optional types include kitchen, bedroom, bathroom, hall, garage, outdoor. Furniture and appliance models are illustrative; names, power and control states are real.

Rotate by dragging the model; zoom with the wheel or zoom buttons. Select a room to show its actual devices. In a selected room, appliance models can be selected to show their device card.

## Privacy and safety

- No personal home layout, entity IDs, device serials, tokens, camera credentials or personal user data are embedded in this release.
- The dashboard communicates with the already signed-in Home Assistant frontend. It does not send telemetry to a Casa Next service.
- Artwork is bundled; room photos can be supplied from Home Assistant's own /local directory.
- Displayed values are from HA state, and actions call HA services only on explicit user interaction. Home Assistant's own permission enforcement still applies.
- Preferences are saved locally in the browser, separately for each configured profile. They do not modify HA's area registry or other dashboards.
- Illustrations are representative, not photographs of the installed device models.
- This is independent community software, not an official Home Assistant product.

## Development and validation

The distributable JS is self-contained and readable (the large data block contains embedded artwork).
From the repository root:

```sh
node --check dist/casa-next.js
node tests/smoke.cjs
```

Tests use synthetic states and verify area discovery, controls, duplicate handling, images and GIFs, language settings, camera selection, empty states and private-ID exclusion. The bundled GitHub workflow runs those tests and the HACS repository validator. Marketplace validation must still be run on the actual GitHub repository.

## Italiano

Casa Next Community è una plancia indipendente che rileva le aree configurate in Home Assistant. Include immagini e GIF integrate, controllo di luci, tapparelle e valvole, energia, telecamere, modalità chiara/scura e planimetria 3D schematica.

Per installarla, aggiungi il repository GitHub (quando pubblicato) come repository personalizzato di categoria Dashboard nel Marketplace, poi crea una scheda con:

```yaml
type: custom:casa-next-community
language: it
```

Per gli interruttori che comandano effettivamente una luce, apri Impostazioni → Interruttori illuminazione. Le associazioni delle stanze sono salvate nel browser. Per i misuratori di consumo giornaliero/mensile, le tariffe e le prese degli elettrodomestici, usa la configurazione YAML mostrata sopra. La planimetria automatica è indicativa e può essere personalizzata tramite floorplan.rooms.

**Beta da verificare su installazioni reali**: i test locali usano stati simulati. La versione privata resta separata.

## License and support

MIT is the proposed license for the Community edition; confirm it before publication. A funding example is included but no donation destination has been activated. See RELEASE-CHECKLIST.md for the publication steps.
