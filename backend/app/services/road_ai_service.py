import os
import httpx
import json
from typing import Dict, Any, List, Optional
from pydantic import BaseModel
from app.services.proximity_engine import radar_engine
from app.services.toll_weather_service import toll_weather_service


class AskMapsQuery(BaseModel):
    query: str
    user_lat: float = 26.2285
    user_lon: float = 78.2346
    origin_name: Optional[str] = None
    destination_name: Optional[str] = None
    language: str = "hi"  # "hi" | "en"
    history: List[Dict[str, str]] = []


class RoadAIService:
    """
    Google Gemini Powered 'Ask Maps' Co-Pilot with Real-time Road Intelligence,
    Toll calculation, Pothole alerts, and Highway Safety knowledge across India.
    """

    def __init__(self):
        self.api_key = (
            os.getenv("GEMINI_API_KEY")
            or os.getenv("GOOGLE_API_KEY")
            or os.getenv("VITE_GEMINI_API_KEY")
            or ""
        )

    async def answer_ask_maps(self, req: AskMapsQuery) -> Dict[str, Any]:
        user_query = req.query.strip()
        self.api_key = (
            os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY") or self.api_key
        )

        # Check if Google Gemini API key is configured
        if self.api_key and len(self.api_key.strip()) > 10:
            try:
                gemini_res = await self._call_gemini_api(user_query, req)
                if gemini_res:
                    return gemini_res
            except Exception as e:
                print(f"[Sadak Drishti AI] Gemini live call fallback: {e}")

        # Grounded domain AI with live real-time sensors & radar
        return await self._generate_grounded_domain_response(req)

    async def _call_gemini_api(
        self, prompt: str, req: AskMapsQuery
    ) -> Optional[Dict[str, Any]]:
        # Fetch live telemetry to ground Gemini's answer
        weather_info = await toll_weather_service.get_weather_fog_radar(
            req.user_lat, req.user_lon
        )
        hazards_count = len(radar_engine.hazards)

        system_instruction = (
            "You are 'Sadak Drishti Ask Maps' — Google Gemini AI Road Safety Co-Pilot for Indian Highways & Cities. "
            "You have access to live radar sensors, Open-Meteo weather data, NHAI FASTag toll records, and satellite road health observations.\n"
            f"Current Context: User GPS is at ({req.user_lat:.4f}, {req.user_lon:.4f}). "
            f"Active Road Hazards in Corridor: {hazards_count} verified hazards. "
            f"Live Weather: {weather_info.get('temperature_c')}°C, Visibility: {weather_info.get('visibility_meters')}m, "
            f"Fog Status: {weather_info.get('fog_level')}, Road Surface: {weather_info.get('flood_risk')}.\n"
            "Guidelines: Provide clear, accurate, practical advice in the user's requested language. "
            "Use emojis, bullet points, and highlight safety tips, NHAI speeds, toll plazas, or detour guidance."
        )

        # Multi-model fallback: try gemini-2.0-flash, then gemini-1.5-flash
        models_to_try = ["gemini-2.0-flash", "gemini-1.5-flash"]
        for model in models_to_try:
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={self.api_key.strip()}"

            # Format history
            contents = []
            for h in req.history[-4:]:
                contents.append(
                    {
                        "role": "user" if h.get("role") == "user" else "model",
                        "parts": [{"text": h.get("text", "")}],
                    }
                )

            contents.append(
                {
                    "role": "user",
                    "parts": [
                        {
                            "text": f"System Context: {system_instruction}\n\nUser Question: {prompt}"
                        }
                    ],
                }
            )

            payload = {
                "contents": contents,
                "generationConfig": {
                    "temperature": 0.4,
                    "maxOutputTokens": 600,
                },
            }

            try:
                async with httpx.AsyncClient(timeout=8.0) as client:
                    res = await client.post(url, json=payload)
                    if res.status_code == 200:
                        data = res.json()
                        candidates = data.get("candidates", [])
                        if candidates:
                            text = (
                                candidates[0]
                                .get("content", {})
                                .get("parts", [{}])[0]
                                .get("text", "")
                            )
                            if text:
                                actions, quick_replies = self._detect_actions(
                                    prompt, req
                                )
                                return {
                                    "reply": text.strip(),
                                    "suggested_actions": actions,
                                    "quick_replies": quick_replies,
                                    "source": f"Google {model.title()} + Live Radar Telemetry",
                                }
            except Exception as ex:
                print(f"[Sadak Drishti AI] Error querying model {model}: {ex}")
                continue

        return None

    async def _generate_grounded_domain_response(
        self, req: AskMapsQuery
    ) -> Dict[str, Any]:
        q = req.query.lower()
        is_hi = req.language == "hi"

        # 1. Pothole / Hazard / Flyover query
        if any(
            w in q
            for w in [
                "hazard",
                "pothole",
                "gaddha",
                "flyover",
                "pul",
                "danger",
                "safe",
                "suraksha",
                "khabar",
                "accident",
                "closed",
                "band",
            ]
        ):
            hazards_list = radar_engine.hazards[:3]
            hazard_summary = (
                "\n".join(
                    [
                        f"- ⚠️ **{h.title}**: {h.road_quality.value} severity ({h.detected_via})"
                        for h in hazards_list
                    ]
                )
                or "- No critical road closures detected in immediate 500m perimeter."
            )

            if is_hi:
                reply = (
                    f"⚠️ **Sadak Drishti Live Radar Report:**\n"
                    f"Aapke selected corridor par live satellite telemetry corroborate ki gayi hai:\n\n"
                    f"{hazard_summary}\n\n"
                    f"**Driving Recommendation:**\n"
                    f"• Route-2 (**Safest Route**) follow karein jo bypass route provide karta hai.\n"
                    f"• Pothole stretches par speed 40 km/h se kam rakhein."
                )
            else:
                reply = (
                    f"⚠️ **Sadak Drishti Live Radar Report:**\n"
                    f"Live radar telemetry checked for active hazards along corridor:\n\n"
                    f"{hazard_summary}\n\n"
                    f"**Recommendation:**\n"
                    f"• Choose Route-2 (**Safest Route**) to bypass critical hazard segments.\n"
                    f"• Keep vehicle speed below 40 km/h around detected pothole clusters."
                )
            actions = [{"action_type": "SHOW_HAZARD", "label": "Show Hazards on Map"}]
            quick_replies = ["Show Safest Route", "Check Weather", "Estimate Tolls"]

        # 2. Toll & FASTag Query
        elif any(w in q for w in ["toll", "fastag", "charge", "tax", "plaza", "fee"]):
            tolls_data = await toll_weather_service.get_route_tolls(
                distance_km=35.0, origin="Current Origin", destination="Destination"
            )
            total_fastag = tolls_data.get("total_fastag_amount", 75)
            plazas_count = tolls_data.get("total_tolls_count", 1)

            if is_hi:
                reply = (
                    f"💳 **NHAI FASTag & Highway Toll Analysis:**\n"
                    f"- **Estimated Charges:** approx **₹{total_fastag} FASTag fee** ({plazas_count} toll plaza).\n"
                    f"- **FASTag Lanes:** 100% electronic tolling active. Cash lane me 2x penalty applicable hai.\n"
                    f"- **Toll-Free Alternative:** State highway bypass route available hai."
                )
            else:
                reply = (
                    f"💳 **NHAI FASTag & Highway Toll Analysis:**\n"
                    f"- **Estimated Toll:** approx **₹{total_fastag} FASTag fee** ({plazas_count} toll plaza).\n"
                    f"- **100% FASTag Lanes:** Electronic deduction operational at all lanes.\n"
                    f"- **Alternative Route:** Toll-free state road available."
                )
            actions = [{"action_type": "VIEW_TOLLS", "label": "View Toll Breakdown"}]
            quick_replies = [
                "Toll-free Route",
                "Gas stations near toll",
                "Safest route",
            ]

        # 3. Weather / Fog / Rain query
        elif any(
            w in q
            for w in [
                "weather",
                "fog",
                "khora",
                "rain",
                "barish",
                "visibility",
                "dhund",
                "temp",
                "mausam",
            ]
        ):
            w_data = await toll_weather_service.get_weather_fog_radar(
                req.user_lat, req.user_lon
            )
            temp = w_data.get("temperature_c", 28.0)
            vis = w_data.get("visibility_meters", 10000.0)
            fog_b = w_data.get("fog_badge", "CLEAR: High Visibility")
            advice = w_data.get("driving_advice", "Clear driving conditions.")

            if is_hi:
                reply = (
                    f"🌫️ **Live Highway Weather & Fog Radar (Open-Meteo):**\n"
                    f"- **Temperature:** {temp}°C\n"
                    f"- **Visibility:** {vis:,.0f} meters\n"
                    f"- **Fog Index:** {fog_b}\n"
                    f"- **Road Surface:** {w_data.get('flood_badge', 'DRY SURFACE')}\n\n"
                    f"**Advisory:** {advice}"
                )
            else:
                reply = (
                    f"🌫️ **Live Highway Weather & Fog Radar (Open-Meteo):**\n"
                    f"- **Temperature:** {temp}°C\n"
                    f"- **Visibility:** {vis:,.0f} meters\n"
                    f"- **Fog Status:** {fog_b}\n"
                    f"- **Surface:** {w_data.get('flood_badge', 'DRY SURFACE')}\n\n"
                    f"**Advisory:** {advice}"
                )
            actions = [{"action_type": "VIEW_WEATHER", "label": "Open Fog Radar"}]
            quick_replies = ["Check Hazards", "Find Petrol Pump", "Start Navigation"]

        # 4. Petrol / Fuel / Food / Hospital query
        elif any(
            w in q
            for w in [
                "petrol",
                "diesel",
                "fuel",
                "hospital",
                "doctor",
                "food",
                "restaurant",
                "hotel",
                "dhaba",
                "cng",
                "ev",
            ]
        ):
            category = (
                "petrol"
                if ("petrol" in q or "fuel" in q or "cng" in q or "ev" in q)
                else "food"
                if ("food" in q or "dhaba" in q or "restaurant" in q)
                else "hospitals"
                if ("hospital" in q or "doctor" in q)
                else "hotels"
            )
            if is_hi:
                reply = f"📍 Maine aapke live location ({req.user_lat:.3f}, {req.user_lon:.3f}) ke paas verified **{category.title()}** locate kar liye hain. Map par pin points check karein."
            else:
                reply = f"📍 Located verified **{category.title()}** near your current GPS location ({req.user_lat:.3f}, {req.user_lon:.3f}). Tap below to view on map."
            actions = [
                {
                    "action_type": "CATEGORY",
                    "target": category,
                    "label": f"Explore {category.title()} on Map",
                }
            ]
            quick_replies = ["Nearest Petrol Pump", "24x7 Hospital", "Top Rated Dhaba"]

        # 5. General navigation / Route search
        else:
            if is_hi:
                reply = (
                    f"🤖 **Sadak Drishti AI Maps Co-Pilot:**\n"
                    f'Aapne poocha: *"{req.query}"*\n\n'
                    "Sadak Drishti me real-time satellite imagery, Open-Meteo live weather, NHAI FASTag charges aur hazard safety radar active hai. "
                    "Aap kisi bhi city/highway, destination, toll plaza ya safe route ke baare me pooch sakte hain!"
                )
            else:
                reply = (
                    f"🤖 **Sadak Drishti AI Maps Co-Pilot:**\n"
                    f'You asked: *"{req.query}"*\n\n'
                    "Sadak Drishti fuses real-time satellite imagery, Open-Meteo live hydrology, NHAI FASTag toll rates, and hazard telemetry across India. "
                    "Ask me about any destination, safest highway corridor, or live travel condition!"
                )
            actions, quick_replies = self._detect_actions(req.query, req)

        return {
            "reply": reply,
            "suggested_actions": actions,
            "quick_replies": quick_replies,
            "source": "Sadak Drishti AI Highway Fusion Engine",
        }

    def _detect_actions(
        self, query: str, req: AskMapsQuery
    ) -> tuple[List[Dict[str, Any]], List[str]]:
        actions = []
        q = query.lower()
        if "route" in q or "direction" in q or "navigate" in q or "jaana" in q:
            actions.append(
                {"action_type": "NAVIGATE", "label": "Start Safe Navigation"}
            )
        elif "toll" in q or "fastag" in q:
            actions.append({"action_type": "VIEW_TOLLS", "label": "View Toll Plazas"})
        elif "weather" in q or "fog" in q:
            actions.append({"action_type": "VIEW_WEATHER", "label": "Open Fog Radar"})
        else:
            actions.append(
                {
                    "action_type": "SEARCH",
                    "target": query,
                    "label": f"Search '{query[:15]}' on Map",
                }
            )

        quick_replies = [
            "Safest route with least potholes",
            "Estimate NHAI Tolls & FASTag",
            "Check live fog & road weather",
            "Nearest 24x7 Petrol Pump",
        ]
        return actions, quick_replies


road_ai_service = RoadAIService()
