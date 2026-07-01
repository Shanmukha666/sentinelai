from __future__ import annotations

import httpx


def map_weather_code(code: int) -> str:
    if code == 0:
        return "clear"
    if code in (1, 2, 3):
        return "cloudy"
    if code in (45, 48):
        return "fog"
    if 51 <= code <= 67:
        return "rain"
    if 71 <= code <= 77:
        return "snow"
    if 80 <= code <= 82:
        return "rain"
    if code >= 95:
        return "storm"
    return "clear"


async def resolve_place_and_weather(latitude: float, longitude: float) -> dict[str, object]:
    async with httpx.AsyncClient(timeout=12.0) as client:
        try:
            place_response = await client.get(
                "https://geocoding-api.open-meteo.com/v1/reverse",
                params={"latitude": latitude, "longitude": longitude, "count": 1, "language": "en", "format": "json"},
            )
            weather_response = await client.get(
                "https://api.open-meteo.com/v1/forecast",
                params={
                    "latitude": latitude,
                    "longitude": longitude,
                    "current": "temperature_2m,weather_code,wind_speed_10m,precipitation",
                    "timezone": "auto",
                },
            )

            place_data = place_response.json() if place_response.status_code == 200 else {}
            weather_data = weather_response.json() if weather_response.status_code == 200 else {}
        except httpx.RequestError:
            place_data = {}
            weather_data = {}

    entry = (place_data.get("results") or [{}])[0]
    current = weather_data.get("current") or {}

    return {
        "location_label": ", ".join(part for part in [entry.get("name"), entry.get("admin1"), entry.get("country")] if part)
        or "Current location",
        "weather": map_weather_code(int(current.get("weather_code", 0) or 0)),
        "temperature": current.get("temperature_2m"),
        "wind_speed": current.get("wind_speed_10m"),
        "precipitation": current.get("precipitation", 0),
    }
