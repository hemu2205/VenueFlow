// VenueFlow GenAI Integration Module (Gemini 1.5 Flash client-side adapter)

const GeminiAPI = {
    // Check if API key is stored locally
    getApiKey() {
        return localStorage.getItem('VENUEFLOW_GEMINI_KEY') || '';
    },

    setApiKey(key) {
        if (key) {
            localStorage.setItem('VENUEFLOW_GEMINI_KEY', key.trim());
        } else {
            localStorage.removeItem('VENUEFLOW_GEMINI_KEY');
        }
    },

    hasKey() {
        return !!this.getApiKey();
    },

    // Main call interface
    async ask(userPrompt, systemInstruction) {
        const apiKey = this.getApiKey();
        
        if (!apiKey) {
            // Fallback to local high-fidelity intelligence simulation
            return new Promise((resolve) => {
                setTimeout(() => {
                    resolve(this.generateMockResponse(userPrompt, systemInstruction));
                }, 1000); // simulate network lag
            });
        }

        try {
            const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    contents: [
                        {
                            role: 'user',
                            parts: [{ text: userPrompt }]
                        }
                    ],
                    systemInstruction: {
                        parts: [{ text: systemInstruction }]
                    },
                    generationConfig: {
                        temperature: 0.4,
                        maxOutputTokens: 800,
                        topP: 0.95
                    }
                })
            });

            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.error?.message || `HTTP error ${response.status}`);
            }

            const data = await response.json();
            const textResponse = data.candidates?.[0]?.content?.parts?.[0]?.text;
            if (!textResponse) {
                throw new Error("Empty response from Gemini API");
            }
            return textResponse;
        } catch (e) {
            console.error("Gemini API direct call failed:", e);
            return `⚠️ **Gemini API Error:** ${e.message}\n\n*Falling back to local AI system:*\n\n${this.generateMockResponse(userPrompt, systemInstruction)}`;
        }
    },

    // Generates a mock response matching the query context
    generateMockResponse(prompt, systemInstruction) {
        const p = prompt.toLowerCase();
        const liveContext = window.engine ? window.engine.getLiveStadiumContext() : null;

        const isOps = systemInstruction && systemInstruction.includes('Operations');

        if (isOps) {
            // --- OPERATIONS COPILOT MOCK ---
            if (p.includes('inc-7842') || p.includes('dehydration') || p.includes('medical')) {
                return `### AI Tactical Incident Analysis — INC-7842 (Medical)
**Severity**: High | **Zone**: North Stand

**Tactical Recommendation Checklist:**
1. 🚨 **Dispatch Directive**: Alert **Medic Team Beta** (currently in North Corridor 3) to deploy with hydration packs and a wheelchair. Estimated arrival: 1.5 minutes.
2. 📢 **Public Service Broadcast**: Trigger a 30-second localized message to Sections 104-106 via the app reminding fans of drinking water locations.
3. 🌡️ **Climate Control**: Adjust mechanical cooling in North Concourse Sector 2 to compensate for higher-than-average solar heat loads.
4. 📍 **Accessible Routing**: Highlight elevator #2 on the medic routing mesh to avoid staircase congestion.

*Would you like to auto-execute this dispatch and broadcast the notification?*`;
            }

            if (p.includes('inc-4109') || p.includes('gate b') || p.includes('crowd')) {
                return `### AI Tactical Incident Analysis — INC-4109 (Crowd Flow)
**Severity**: Medium | **Zone**: East Gate B

**Tactical Recommendation Checklist:**
1. 👮 **Staff Reallocation**: Dispatch 2 ticketing officers from Gate A (currently at lowest wait time: 3m) to support scanning at Gate B.
2. 🧭 **Dynamic Signage**: Direct the smart LED billboards outside the East Plaza to display a directional arrow: *"Gate B crowded. Please use Gate A or Gate H (3 min waits)."*
3. 📲 **Geofenced App Push**: Send a push notification to fans within 500m approaching East Gate B, offering a visual shortcut path to Gate A.
4. 🔌 **Tech Check**: Trigger an automated network ping to the ticketing terminals at Gate B. (Probability of network switch glitch: 72%).

*Would you like to dispatch additional staff and update exterior smart signage now?*`;
            }

            if (p.includes('inc-9011') || p.includes('leak') || p.includes('maintenance')) {
                return `### AI Tactical Incident Analysis — INC-9011 (Maintenance)
**Severity**: Low | **Zone**: West Concourse Restroom

**Tactical Recommendation Checklist:**
1. 🧹 **Staff Dispatch**: Confirm **Janitorial Unit 4** has arrived with wet floor signs.
2. 🔧 **Plumbing Intervention**: Assign Maintenance Specialist Sarah to inspect water valve 4B (located behind concession stand 12) to shut off the supply line leak.
3. 🚻 **Fan Rerouting**: Update wait estimates for West Restrooms on the fan app to "Temporarily Under Maintenance". Route fans to the North Restroom Hub (3 min wait).

*Click 'Dispatch' to verify maintenance specialist work order.*`;
            }

            if (prompt.startsWith('analyze_incident_')) {
                const incId = prompt.replace('analyze_incident_', '');
                return `### AI Incident Advisory for ${incId}
**System Status**: Parsing details...
- **Incident Severity**: High
- **Context Assessment**: Zone congestion is currently at 74%.
- **Action Plan**: 
  1. Notify closest stadium steward in Section 100.
  2. Maintain a clear access way for stadium response crew.
  3. Prepare localized push alert for security.`;
            }

            // General Ops question
            return `### 📊 Venue Command Copilot Insights
I am monitoring stadium conditions for the FIFA World Cup match (**USA vs. England**). 

**Current Operations Anomalies:**
1. ⚠️ **East Concourse Congestion**: Crowd density is at **88%** due to the ticket scanning slowdown at Gate B.
2. 🕒 **Transit Advisory**: Rideshare lanes are experiencing a **15-minute delay**. Recommend broadcasting metro-boarding incentives (10% merch discount codes) to reduce private vehicle load and promote sustainability.

*Ask me to: "Draft a crowd alert for East Stand fans", "Optimize Gate staff distribution", or "Analyze incident INC-4109"*`;
        } else {
            // --- FAN CONCIERGE MOCK ---
            
            // Spanish
            if (p.includes('baño') || p.includes('sanitario') || p.includes('wc') && (p.includes('donde') || p.includes('dónde'))) {
                return `👋 ¡Hola! Los baños más cercanos están en el **Restaurante del Sector Oeste** (1 min de espera, adaptado para sillas de ruedas) o en el **Conector del Sector Norte** (3 min de espera).
                
¿Quieres que dibuje la ruta en el mapa en tiempo real?`;
            }
            
            // French
            if (p.includes('toilette') || p.includes('bain') || p.includes('wc') && p.includes('ou')) {
                return `Bonjour! Les toilettes les plus proches sont situées dans le **Hub Ouest** (1 min d'attente, accès PMR complet) ou le **Hub Nord** (3 min d'attente).
                
Souhaitez-vous que je trace l'itinéraire sur la carte ?`;
            }

            // Restrooms
            if (p.includes('restroom') || p.includes('toilet') || p.includes('wc') || p.includes('bathroom')) {
                const wait = liveContext ? liveContext.facilityWaits.westRestroom : 2;
                return `🚻 **Restroom Status & Location:**
The nearest restroom is the **West Restroom Hub** (behind Section 400).
- **Wait Time**: ~${wait} minutes (shortest line).
- **Accessibility**: Fully ADA compliant with wheelchair-accessible stalls, diaper changing decks, and automated doors.
- **Sustainability**: Equipped with water-saving aerators and compostable paper towel bins.

*Tip: Avoid the North Restroom Hub right now, as wait times are currently running longer (~${liveContext ? liveContext.facilityWaits.northRestroom : 5} minutes).*`;
            }

            // Food & Concessions
            if (p.includes('food') || p.includes('drink') || p.includes('beer') || p.includes('eat') || p.includes('burger') || p.includes('nachos') || p.includes('hot dog') || p.includes('coke') || p.includes('water')) {
                const nWait = liveContext ? liveContext.facilityWaits.northFoodCourt : 5;
                const sWait = liveContext ? liveContext.facilityWaits.southBar : 2;
                return `🍔 **Food & Drinks Guide:**
Here are your dining choices based on current line times:
1. 🍺 **South Bar** (South Concourse): **${sWait} min wait**. Specializes in local craft beers, hot dogs, and loaded nachos.
2. 🍔 **North Food Court** (North Concourse): **${nWait} min wait**. Burgers, pizzas, vegetarian alternatives, and soft drinks.
3. 🥩 **East Grill** (East Concourse): **${liveContext ? liveContext.facilityWaits.eastGrill : 8} min wait**. Angus steak sandwiches and fries.

🌱 **Sustainability Note**: All concessions at the National Stadium utilize **100% certified compostable packaging** (cups, wrappers, cutlery). Please dispose of your waste in the green **Compost** bins situated throughout the concourse.`;
            }

            // Accessibility
            if (p.includes('accessibility') || p.includes('wheelchair') || p.includes('elevator') || p.includes('ramp') || p.includes('disabled') || p.includes('ada')) {
                return `♿ **Accessibility Assistance:**
We want your World Cup experience to be completely comfortable.
- **Accessible Entries**: Gates A, C, E, and G are equipped with low-slope wheelchair ramps and automatic wide doors. Gates B, D, F, and H contain stairs and are not recommended for mobility aids.
- **Vertical Transit**: Elevators are located at Section 105 (North Stand) and Section 215 (South Stand) to take you to the Upper Stands and Suite Levels.
- **Sensory Warning**: A high-decibel goal siren is used. Sensory bags (noise-canceling headphones, fidget tools) are available for free check-out at the Guest Services desk at Section 108.

*Would you like me to map an elevator-friendly route from your entrance to Section 205?*`;
            }

            // Gates
            if (p.includes('gate') || p.includes('entrance') || p.includes('entry') || p.includes('arrive') || p.includes('wait at gate')) {
                return `🚪 **Gate Waiting Times:**
Here is the status of the stadium entry gates:
- **Gate A (North)**: ${liveContext ? liveContext.gateWaits.A : 3} min wait (Highly recommended)
- **Gate E (South)**: ${liveContext ? liveContext.gateWaits.E : 5} min wait
- **Gate B (North-East)**: ${liveContext ? liveContext.gateWaits.B : 7} min wait (Backlogged)
- **Gate C (East)**: ${liveContext ? liveContext.gateWaits.C : 12} min wait (⚠️ Heavy backlog due to scanner issues)

*Recommendation: If you are arriving from the East transit loop, walk 100 meters north to enter via **Gate A** to save over 10 minutes of wait time.*`;
            }

            // Sustainability
            if (p.includes('sustainability') || p.includes('green') || p.includes('recycle') || p.includes('carbon') || p.includes('solar') || p.includes('environment')) {
                return `🌱 **FIFA 2026 Sustainable Stadium Operations:**
National Stadium is proud to operate as a net-zero carbon venue.
- **Renewable Energy**: 85% of today's energy is supplied by our high-efficiency rooftop solar arrays, with the rest sourced from certified regional wind power.
- **Zero-Waste Goal**: 100% of concessions food packaging is compostable. We aim to divert 95% of event waste from landfills. Please help us by placing cups, plates, and food scraps in the **Compost** bin.
- **Water Conservation**: The stadium collects rainwater for pitch irrigation and toilet flushing, reducing fresh municipal water consumption by 60%.
- **Green Travel**: Save emissions! Board the Electric Light Rail Metro (Station: Stadium-Chinatown) which is 100% carbon-free.

*Tip: Use the AI Concierge to find the nearest waste-sorting station!*`;
            }

            // Transit / Transportation
            if (p.includes('transit') || p.includes('transport') || p.includes('metro') || p.includes('bus') || p.includes('uber') || p.includes('taxi') || p.includes('parking') || p.includes('drive')) {
                const rideshareDelay = liveContext ? liveContext.transitState.rideshare.delay : 15;
                const busDelay = liveContext ? liveContext.transitState.expressBus.delay : 7;
                return `🚆 **FIFA World Cup Transit Information:**
To ensure a smooth departure, here are the real-time transit options:
1. 🚈 **Electric Light Rail Metro** (Recommended): **Normal Service** (No delays). 100% electric, carbon-free transit. Station entrance is a 3-minute walk from Gate G.
2. 🚌 **Express Shuttle Bus**: **Minor Delay (${busDelay} min)**. Connects to downtown park-and-ride hubs.
3. 🚗 **Rideshare & Taxis**: **Heavy Congestion (${rideshareDelay} min delays)**. Surge pricing in effect. The pickup zone is located in Lot 4 (South Exit).

🌱 *Save time and the planet! Taking the electric metro avoids traffic and reduces your game-day travel carbon footprint by 94% compared to rideshare.*`;
            }

            // Seating Directions
            if (p.includes('seat') || p.includes('section') || p.includes('where is my seat') || p.includes('how to get to my seat')) {
                return `🏟️ **Seating Directions to Section 205, Row K, Seat 14:**
Here is your step-by-step route:
1. From your entry gate, head to the **Inner Concourse** corridor.
2. Locate **Elevator A** near Section 105 or take the escalators up to the **Level 2 Concourse**.
3. Walk east towards **Section 205** (look for the overhead portal indicators).
4. Enter Portal 205; Row K is the 11th row down towards the playing pitch.

*Need an accessible route? Let me know and I will generate an elevator-only wayfinding path.*`;
            }

            // Fallback general concierge response
            return `👋 **Welcome to the FIFA World Cup 2026™ AI Concierge!**

I have real-time access to stadium crowd levels, wait times, public transit schedules, and accessibility routes for the **USA vs. England** match.

Here are things you can ask me:
- 🚻 *"Where is the nearest restroom with the shortest line?"*
- 🍔 *"Which concessions are open and what are their wait times?"*
- ♿ *"Show me the wheelchair-accessible route to my seat."*
- 🚆 *"What is the fastest and greenest way back to downtown?"*
- 🚪 *"Which entrance gate has the lowest wait time?"*
- 🌱 *"Tell me about the stadium's sustainability features."*

*Please select one of the quick assistance buttons below or type your question.*`;
        }
    }
};

// Bind to window context
window.GeminiAPI = GeminiAPI;
