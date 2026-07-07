// Mock Crowd Engine for Local Development & Testing - World Cup 2026 Edition
class CrowdEngine {
    constructor() {
        this.baseThroughput = 1200;
        this.zones = ['North Concourse', 'South Concourse', 'East Concourse', 'West Concourse', 'VIP Deck', 'Gates Area'];
        
        // Node Coordinates for Visual Wayfinding Path Drawing on the 800x500 SVG Map
        this.nodes = {
            'gate-a': { name: 'Gate A (North Entry)', x: 400, y: 25, accessibility: 'Accessible (Ramps & Elevators)' },
            'gate-b': { name: 'Gate B (North-East Entry)', x: 700, y: 130, accessibility: 'Stairs only' },
            'gate-c': { name: 'Gate C (East Entry)', x: 750, y: 250, accessibility: 'Accessible (Elevators)' },
            'gate-d': { name: 'Gate D (South-East Entry)', x: 700, y: 370, accessibility: 'Stairs only' },
            'gate-e': { name: 'Gate E (South Entry)', x: 400, y: 475, accessibility: 'Accessible (Ramp)' },
            'gate-f': { name: 'Gate F (South-West Entry)', x: 100, y: 370, accessibility: 'Stairs only' },
            'gate-g': { name: 'Gate G (West Entry)', x: 50, y: 250, accessibility: 'Accessible (Elevators)' },
            'gate-h': { name: 'Gate H (North-West Entry)', x: 100, y: 130, accessibility: 'Stairs only' },
            'section-105': { name: 'Section 105 (Concourse)', x: 300, y: 140, accessibility: 'Accessible' },
            'section-210': { name: 'Section 210 (Upper Stand)', x: 550, y: 250, accessibility: 'Elevator access available' },
            'section-305': { name: 'Section 305 (Suites)', x: 500, y: 360, accessibility: 'Premium Elevator' },
            'seat': { name: 'My Seat (Section 205, Row K)', x: 500, y: 140, accessibility: 'Stairs from Section 105 corridor' },
            'food-north': { name: 'North Food Court (Concourse)', x: 350, y: 80, accessibility: 'Accessible' },
            'food-south': { name: 'South Bar (Concourse)', x: 450, y: 420, accessibility: 'Accessible' },
            'east-grill': { name: 'East Grill & Concessions', x: 650, y: 200, accessibility: 'Accessible' },
            'restroom-west': { name: 'West Restroom Hub', x: 150, y: 250, accessibility: 'Accessible (ADA compliant)' },
            'restroom-north': { name: 'North Restroom Hub', x: 480, y: 80, accessibility: 'Accessible' },
            'merch': { name: 'Main Merchandise Store', x: 200, y: 130, accessibility: 'Accessible' },
            'medical': { name: 'North Medical Station', x: 250, y: 420, accessibility: 'Accessible' },
            'exit-nearest': { name: 'Nearest Safe Exit', x: 50, y: 250, accessibility: 'Accessible' }
        };

        // Predefined Visual SVG Paths (series of points [x, y]) for rendering route lines
        this.paths = {
            'gate-a-to-seat': [[400, 25], [400, 80], [500, 140]],
            'gate-a-to-food-north': [[400, 25], [350, 80]],
            'gate-c-to-seat': [[750, 250], [650, 200], [500, 140]],
            'gate-e-to-seat': [[400, 475], [400, 420], [500, 360], [500, 140]],
            'gate-g-to-seat': [[50, 250], [150, 250], [300, 140], [500, 140]],
            'section-105-to-food-north': [[300, 140], [350, 80]],
            'section-210-to-food-north': [[550, 250], [650, 200], [480, 80], [350, 80]],
            'section-305-to-food-north': [[500, 360], [450, 420], [250, 420], [150, 250], [300, 140], [350, 80]],
            'gate-a-to-restroom-west': [[400, 25], [100, 130], [150, 250]],
            'gate-e-to-medical': [[400, 475], [250, 420]],
            'gate-g-to-merch': [[50, 250], [200, 130]],
            'section-105-to-exit-nearest': [[300, 140], [150, 250], [50, 250]]
        };

        // Initial Active Incidents
        this.incidents = [
            {
                id: 'INC-7842',
                type: 'medical',
                severity: 'high',
                location: 'North Concourse (near Sect 104)',
                desc: 'Fan experiencing high dehydration symptoms; paramedic response initiated.',
                timestamp: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
                status: 'active',
                assignedResponder: 'Medic Team Beta'
            },
            {
                id: 'INC-4109',
                type: 'crowd',
                severity: 'medium',
                location: 'East Gate B Corridors',
                desc: 'Ticket scanner glitch causing slow scanning; backlog of approx 150 fans.',
                timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
                status: 'active',
                assignedResponder: 'Security Supervisor Lee'
            },
            {
                id: 'INC-9011',
                type: 'maintenance',
                severity: 'low',
                location: 'West Concourse (Restroom Hub)',
                desc: 'Water leaking near sink station. Floor sign placed.',
                timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
                status: 'active',
                assignedResponder: 'Janitorial Unit 4'
            }
        ];

        // Global Concession and gate base wait times
        this.queues = {
            'food': 6,
            'restroom': 3,
            'gate': 4,
            'merch': 10
        };

        // Real-time Public Transit & Sustainability Info
        this.transit = {
            metro: { status: 'Normal', delay: 0, crowd: 'Moderate', greenScore: 'Excellent (100% Electric)' },
            expressBus: { status: 'Minor Delay', delay: 7, crowd: 'High', greenScore: 'Good (Hybrid)' },
            rideshare: { status: 'Congested', delay: 15, crowd: 'Very High', greenScore: 'Average' }
        };

        // Sustainability Stadium Info
        this.sustainability = {
            energySource: '85% Rooftop Solar + 15% Green Grid',
            wasteDiverted: '92% (Compostable packaging used at all concessions)',
            waterSaving: 'Recycled rainwater used for stadium sanitation'
        };
    }

    calculateWaitTime(type, density) {
        const base = this.queues[type] || 3;
        const penalty = Math.max(0, (density - 50) / 10);
        return Math.max(1, Math.round(base + penalty));
    }

    getZoneDensity(zoneName) {
        const timeFactor = (Date.now() % 60000) / 60000;
        const wave = Math.sin(timeFactor * Math.PI * 2) * 15;
        const noise = (Math.random() - 0.5) * 8;
        
        let baseDensity = 50;
        if (zoneName.includes('Gates')) baseDensity = 68;
        if (zoneName.includes('VIP')) baseDensity = 25;
        if (zoneName.includes('East')) baseDensity = 75; // simulating crowd build up due to Gate B incident

        return Math.min(100, Math.max(0, Math.round(baseDensity + wave + noise)));
    }
    
    // Complex routing method
    getRoutingData(startNode, endNode) {
        const pathKey = `${startNode}-to-${endNode}`;
        const reversePathKey = `${endNode}-to-${startNode}`;
        
        let points = this.paths[pathKey];
        if (!points && this.paths[reversePathKey]) {
            points = [...this.paths[reversePathKey]].reverse();
        }
        
        // Default fallback coordinate path if not predefined
        if (!points) {
            const startCoord = this.nodes[startNode] || { x: 400, y: 250 };
            const endCoord = this.nodes[endNode] || { x: 400, y: 250 };
            
            // Midpoint helper to navigate around playing field (rect: 250, 170 to 550, 330)
            const pointsList = [
                [startCoord.x, startCoord.y]
            ];
            
            // Check if route crosses field, add midpoint bypass
            if ((startCoord.y < 170 && endCoord.y > 330) || (startCoord.y > 330 && endCoord.y < 170)) {
                // Bypass through concourses
                if (startCoord.x < 400) {
                    pointsList.push([150, 250]); // West Bypass
                } else {
                    pointsList.push([650, 250]); // East Bypass
                }
            }
            pointsList.push([endCoord.x, endCoord.y]);
            points = pointsList;
        }

        // Calculate dynamic ETA based on crowd density
        const avgDensity = (this.getZoneDensity('North Concourse') + this.getZoneDensity('Gates Area')) / 2;
        const baseSpeed = 1.4; // meters per second
        const congestionFactor = Math.max(0.4, 1 - (avgDensity / 120));
        
        // Calculate total distance between segments
        let distance = 0;
        for (let i = 0; i < points.length - 1; i++) {
            const dx = points[i+1][0] - points[i][0];
            const dy = points[i+1][1] - points[i][1];
            distance += Math.sqrt(dx*dx + dy*dy);
        }
        
        // Scale distance to meters (1px ~ 0.8 meters)
        const meters = Math.round(distance * 0.8);
        const seconds = Math.round(meters / (baseSpeed * congestionFactor));
        const minutes = Math.round(seconds / 60);
        
        // Directions text description
        let textDirection = `Exit ${this.nodes[startNode]?.name || startNode}. `;
        if (avgDensity > 75) {
            textDirection += `⚠️ Concourse congestion detected. Rerouting via outer ring bypass. `;
        } else {
            textDirection += `Proceed along standard concourse corridors. `;
        }
        textDirection += `Arrive at ${this.nodes[endNode]?.name || endNode}.`;

        return {
            points,
            distance: `${meters}m`,
            eta: `${minutes > 0 ? minutes : 1} min`,
            accessibility: this.nodes[endNode]?.accessibility || 'Standard Access',
            text: textDirection
        };
    }
    
    addIncident(incident) {
        const id = 'INC-' + Math.floor(1000 + Math.random() * 9000);
        const newIncident = { 
            id, 
            type: incident.type,
            severity: incident.severity,
            location: incident.location,
            desc: incident.desc,
            timestamp: new Date().toISOString(), 
            status: 'active',
            assignedResponder: 'Ops Dispatch Team ' + Math.floor(Math.random() * 5 + 1)
        };
        this.incidents.unshift(newIncident);
        return newIncident;
    }

    resolveIncident(id) {
        const incident = this.incidents.find(i => i.id === id);
        if (incident) {
            incident.status = 'resolved';
            incident.resolvedAt = new Date().toISOString();
        }
        return incident;
    }

    getLiveStadiumContext() {
        // Collects deep contextual parameters to feed into the Gemini API
        return {
            eventName: "FIFA World Cup 2026™ — Group Stage Match 14",
            stadium: "National Stadium Vancouver (BC Place)",
            teams: "United States vs. England",
            currentTime: new Date().toISOString(),
            attendance: {
                total: 67432,
                capacity: 68000,
                occupancyRate: "99.1%"
            },
            transitState: this.transit,
            sustainabilityState: this.sustainability,
            gateWaits: {
                A: this.calculateWaitTime('gate', this.getZoneDensity('Gates Area') - 10),
                B: this.calculateWaitTime('gate', this.getZoneDensity('Gates Area') + 15),
                C: this.calculateWaitTime('gate', this.getZoneDensity('Gates Area') + 25),
                D: this.calculateWaitTime('gate', this.getZoneDensity('Gates Area') - 15),
                E: this.calculateWaitTime('gate', this.getZoneDensity('Gates Area') + 5),
                F: this.calculateWaitTime('gate', this.getZoneDensity('Gates Area') - 5),
                G: this.calculateWaitTime('gate', this.getZoneDensity('Gates Area') + 10),
                H: this.calculateWaitTime('gate', this.getZoneDensity('Gates Area') - 10)
            },
            facilityWaits: {
                northFoodCourt: this.calculateWaitTime('food', this.getZoneDensity('North Concourse')),
                southBar: this.calculateWaitTime('food', this.getZoneDensity('South Concourse')),
                eastGrill: this.calculateWaitTime('food', this.getZoneDensity('East Concourse')),
                westRestroom: this.calculateWaitTime('restroom', this.getZoneDensity('West Concourse')),
                northRestroom: this.calculateWaitTime('restroom', this.getZoneDensity('North Concourse')),
                merchStore: this.calculateWaitTime('merch', this.getZoneDensity('East Concourse'))
            },
            activeIncidents: this.incidents.filter(i => i.status === 'active')
        };
    }
}

// Export for environment compatibility
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CrowdEngine;
} else if (typeof window !== 'undefined') {
    window.CrowdEngine = CrowdEngine;
} else if (typeof globalThis !== 'undefined') {
    globalThis.CrowdEngine = CrowdEngine;
}
