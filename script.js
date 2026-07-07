/* ═══════════════════════════════════════════════════════
   VenueFlow Interactive Logic - World Cup 2026 Edition
   ═══════════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Initialise State & Engine
    window.engine = typeof CrowdEngine !== 'undefined' ? new CrowdEngine() : null;
    let currentMode = 'fan';
    let cart = [];
    let activeIncidentIdForAI = null;

    // Speech Recognition & Synthesis variables
    let recognition = null;
    let speechSynth = window.speechSynthesis;
    let currentUtterance = null;

    // Setup Web Speech API for Dictation if supported
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
        recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-US';
    }

    // System Prompts for GenAI
    const getSystemConciergePrompt = () => {
        const context = window.engine ? window.engine.getLiveStadiumContext() : {};
        return `You are the official FIFA World Cup 2026™ Stadium AI Concierge for Vancouver BC Place stadium. You assist international fans in their native languages.
Current Match: United States vs. England (Group Stage Match 14).
Stadium Attendance: ${context.attendance?.total || 67432} / ${context.attendance?.capacity || 68000} (Capacity: ${context.attendance?.occupancyRate || '99%'}).

Live Concession Waits:
- North Food Court: ${context.facilityWaits?.northFoodCourt || 6} mins
- South Bar: ${context.facilityWaits?.southBar || 3} mins
- East Grill: ${context.facilityWaits?.eastGrill || 8} mins
- Main Merchandise Store: ${context.facilityWaits?.merchStore || 10} mins

Live Restroom Waits:
- West Restroom Hub: ${context.facilityWaits?.westRestroom || 1} min (ADA accessible)
- North Restroom Hub: ${context.facilityWaits?.northRestroom || 5} mins (ADA accessible)

Live Entry Gate Waits:
- Gate A (North): ${context.gateWaits?.A || 3} mins
- Gate B (North-East): ${context.gateWaits?.B || 7} mins (Stairs only)
- Gate C (East): ${context.gateWaits?.C || 12} mins (⚠️ Terminals bottleneck)
- Gate E (South): ${context.gateWaits?.E || 5} mins
- Gate G (West): ${context.gateWaits?.G || 10} mins

Live Transportation Status:
- Electric Light Rail Metro: Normal service (0m delays). Station is near Gate G. Highly sustainable.
- Express Shuttle Bus: Minor delays of ${context.transitState?.expressBus.delay || 7} mins.
- Rideshare & Lot 4: Congested. ${context.transitState?.rideshare.delay || 15} mins delays.

Accessibility Guidelines:
- Accessible Ramp/Elevator entries: Gates A, C, E, G.
- Stairs only: Gates B, D, F, H.
- Elevators: Located at Section 105 (North Stands) and Section 215 (South Stands).

Sustainability Mandates:
- 100% Compostable food packaging at all concessions. Dispose of in Green Compost Bins.
- Renewable Energy: 85% solar-powered today.
- Recycled rainwater flushing system.

INSTRUCTIONS:
1. Provide extremely helpful, clear, and structured responses using markdown headers and bullet points.
2. Be brief and concise; fans are in a stadium and need answers quickly.
3. Automatically guide mobility-impaired fans to accessible entries (A, C, E, G) and elevator sections.
4. Advise fans to take electric light rail to reduce carbon emission footprints.
5. Remind fans that all food packaging is compostable and belongs in the Compost Bin.
6. Support multiple languages by replying in the same language the fan uses (Spanish, French, Portuguese, etc.).`;
    };

    const getSystemOpsPrompt = () => {
        const context = window.engine ? window.engine.getLiveStadiumContext() : {};
        return `You are the Senior Operations Command AI Agent at the FIFA World Cup 2026 Stadium. You analyze incidents and provide real-time decision support.
Stadium: Vancouver BC Place (USA vs. England).
Staff Deployed: ${context.staffOnDuty || 847} operators.

Active Incidents: ${JSON.stringify(context.activeIncidents || [])}

INSTRUCTIONS:
1. Generate a 4-step tactical checklist to resolve the incident requested by the operator.
2. Assign specific nearby staff/responder units (e.g. Medic Team Beta, Security Supervisor Lee, Janitorial Unit 4).
3. Draft a clear geofenced public alert (max 40 words) that will be broadcast to fans near the incident zone to redirect them safely.
4. Keep the output clean, professional, and actionable. Use markdown headers.`;
    };


    // 2. Navigation & Mode Switching
    const fanView = document.getElementById('fan-view');
    const opsView = document.getElementById('ops-view');
    const modeBtns = document.querySelectorAll('.mode-btn, .mobile-mode-btn');

    modeBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            currentMode = btn.dataset.mode;
            
            modeBtns.forEach(b => {
                if(b.dataset.mode === currentMode) b.classList.add('active');
                else b.classList.remove('active');
            });

            if (currentMode === 'fan') {
                fanView.classList.add('active');
                opsView.classList.remove('active');
                document.body.style.background = 'var(--bg-primary)';
            } else {
                fanView.classList.remove('active');
                opsView.classList.add('active');
                document.body.style.background = '#020409'; // Dark black for ops command look
            }
            
            const mobileNav = document.getElementById('mobile-nav');
            if (mobileNav) mobileNav.classList.remove('open');
        });
    });

    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', () => {
            document.getElementById('mobile-nav').classList.toggle('open');
        });
    }

    // 3. Fan Tabs Management
    const fanTabs = document.querySelectorAll('.fan-tab');
    const fanPanels = document.querySelectorAll('.fan-panel');

    fanTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const targetId = `panel-${tab.dataset.tab}`;
            
            fanTabs.forEach(t => t.classList.remove('active'));
            fanPanels.forEach(p => p.classList.remove('active'));
            
            tab.classList.add('active');
            document.getElementById(targetId).classList.add('active');
        });
    });

    // 4. Wayfinding (SVG path plotting & UI details)
    const btnNavigate = document.getElementById('btn-navigate');
    const routeResult = document.getElementById('route-result');
    const routingPath = document.getElementById('wayfinding-routing-path');

    if (btnNavigate) {
        btnNavigate.addEventListener('click', () => {
            const from = document.getElementById('nav-from').value;
            const to = document.getElementById('nav-to').value;
            
            routeResult.innerHTML = `
                <div style="text-align:center; padding:30px;">
                    <span class="material-icons" style="animation: spin 1s linear infinite; color: var(--accent-indigo);">autorenew</span>
                    <p style="margin-top: 10px;">Computing optimal crowd-aware path route...</p>
                </div>
            `;
            
            setTimeout(() => {
                if (!window.engine) return;
                const route = window.engine.getRoutingData(from, to);
                
                // Draw path on SVG stadium map
                if (routingPath && route.points) {
                    let dStr = `M ${route.points[0][0]} ${route.points[0][1]}`;
                    for (let i = 1; i < route.points.length; i++) {
                        dStr += ` L ${route.points[i][0]} ${route.points[i][1]}`;
                    }
                    routingPath.setAttribute('d', dStr);
                    routingPath.style.display = 'block';

                    // Glow effect color based on crowd density warnings
                    if (route.text.includes('congestion')) {
                        routingPath.setAttribute('stroke', 'var(--amber)');
                    } else {
                        routingPath.setAttribute('stroke', 'var(--cyan)');
                    }

                    // Prompt map tab focus
                    showToast("Route plotted on Stadium Map! Check Map tab.");
                }

                // Render description in UI
                routeResult.innerHTML = `
                    <div style="background:var(--bg-elevated); padding:20px; border-radius:12px; border-left:4px solid var(--accent-indigo);">
                        <h4 style="margin-bottom:10px; display:flex; align-items:center; gap:8px;">
                            <span class="material-icons" style="color: var(--accent-secondary);">check_circle</span> Route Calculated
                        </h4>
                        <p style="font-weight:600; font-size: 1.05rem; margin-bottom:8px;">${route.text}</p>
                        
                        <div style="display:grid; grid-template-columns: 1fr 1fr; gap: 12px; margin: 16px 0; padding: 12px; background: rgba(0,0,0,0.2); border-radius: 6px;">
                            <div>
                                <div style="font-size: 0.75rem; color: var(--text-secondary);">DISTANCE</div>
                                <div style="font-weight: 700; font-size:1.1rem; color: #fff;">${route.distance}</div>
                            </div>
                            <div>
                                <div style="font-size: 0.75rem; color: var(--text-secondary);">ESTIMATED TIME</div>
                                <div style="font-weight: 700; font-size:1.1rem; color: var(--accent-secondary);">${route.eta}</div>
                            </div>
                            <div style="grid-column: span 2; border-top: 1px solid var(--border-subtle); padding-top: 8px;">
                                <div style="font-size: 0.75rem; color: var(--text-secondary);">ACCESSIBILITY AUDIT</div>
                                <div style="font-weight: 600; font-size:0.85rem; color: var(--text-primary);"><span class="material-icons" style="font-size: 14px; vertical-align: middle;">wheelchair_pickup</span> ${route.accessibility}</div>
                            </div>
                        </div>

                        <button class="btn-primary btn-full" style="background: var(--accent-indigo); color: #fff; margin-top: 8px;" onclick="window.showToast('AR Navigation active. Please follow highlighted path on camera.')">
                            <span class="material-icons">filter_center_focus</span> Launch AR Navigation
                        </button>
                    </div>
                `;
            }, 800);
        });
    }

    // 5. Pre-Ordering System
    document.querySelectorAll('.btn-add-cart').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const itemEl = e.target.closest('.menu-item');
            const id = itemEl.dataset.id;
            const name = itemEl.dataset.name;
            const price = parseFloat(itemEl.dataset.price);
            
            cart.push({ id, name, price });
            updateCart();
            showToast(`Added ${name} to cart`);
        });
    });

    function updateCart() {
        const cartItemsEl = document.getElementById('cart-items');
        const cartFooter = document.getElementById('cart-footer');
        const cartTotalVal = document.getElementById('cart-total-value');
        
        if (cart.length === 0) {
            cartItemsEl.innerHTML = '<div class="cart-empty">Your cart is empty</div>';
            cartFooter.style.display = 'none';
            return;
        }

        cartItemsEl.innerHTML = '';
        let total = 0;
        
        cart.forEach((item, index) => {
            total += item.price;
            const div = document.createElement('div');
            div.className = 'cart-item';
            div.innerHTML = `
                <span>${item.name}</span>
                <span>$${item.price.toFixed(2)}</span>
            `;
            cartItemsEl.appendChild(div);
        });

        cartTotalVal.textContent = `$${total.toFixed(2)}`;
        cartFooter.style.display = 'block';
    }

    const btnPlaceOrder = document.getElementById('btn-place-order');
    if (btnPlaceOrder) {
        btnPlaceOrder.addEventListener('click', () => {
            const selectEl = document.getElementById('pickup-location');
            const selectedText = selectEl.options[selectEl.selectedIndex].text;
            
            // Track analytics trigger
            if(typeof gtag !== 'undefined') {
                gtag('event', 'purchase', { value: document.getElementById('cart-total-value').textContent });
            }
            
            // Customize success modal message
            document.getElementById('modal-message').innerHTML = `Your order will be prepared for collection at the <strong>${selectedText}</strong>. Please show confirmation ticket on arrival.`;
            document.getElementById('order-modal').classList.add('open');
            
            cart = [];
            updateCart();
        });
    }

    document.getElementById('btn-close-modal')?.addEventListener('click', () => {
        document.getElementById('order-modal').classList.remove('open');
    });

    // 6. GenAI Fan Assistant Chat logic
    const chatInput = document.getElementById('ai-chat-input');
    const btnSendChat = document.getElementById('btn-send-chat');
    const chatBody = document.getElementById('ai-chat-body');
    const voiceBtn = document.getElementById('btn-voice-dictate');

    const handleSendMessage = async () => {
        const text = chatInput.value.trim();
        if (!text) return;

        // Render User Message
        appendMessage('user', text);
        chatInput.value = '';

        // Add Typing Indicator
        const typingId = appendTypingIndicator();

        // Get System Prompt
        const systemPrompt = getSystemConciergePrompt();

        try {
            const aiReply = await GeminiAPI.ask(text, systemPrompt);
            removeTypingIndicator(typingId);
            appendMessage('ai', aiReply);
        } catch (e) {
            removeTypingIndicator(typingId);
            appendMessage('ai', `Sorry, I encountered an issue contacting the intelligence core: ${e.message}`);
        }
    };

    if (btnSendChat) btnSendChat.addEventListener('click', handleSendMessage);
    if (chatInput) {
        chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') handleSendMessage();
        });
    }

    // Audio Read-aloud reader
    window.readAloud = function(btn, text) {
        if (!speechSynth) {
            showToast("Speech synthesis not supported on this browser.");
            return;
        }

        if (btn.classList.contains('speaking')) {
            speechSynth.cancel();
            btn.classList.remove('speaking');
            btn.innerHTML = `<span class="material-icons" style="font-size: 16px;">volume_up</span>`;
            return;
        }

        // Cancel existing reads
        speechSynth.cancel();
        document.querySelectorAll('.tts-speak-btn').forEach(b => {
            b.classList.remove('speaking');
            b.innerHTML = `<span class="material-icons" style="font-size: 16px;">volume_up</span>`;
        });

        // Strip Markdown headers & asterisks from text for smoother reading
        const cleanText = text.replace(/[*#`_\-]/g, '').replace(/\[.*\]\(.*\)/g, '');
        currentUtterance = new SpeechSynthesisUtterance(cleanText);
        
        btn.classList.add('speaking');
        btn.innerHTML = `<span class="material-icons" style="font-size: 16px;">volume_mute</span>`;

        currentUtterance.onend = () => {
            btn.classList.remove('speaking');
            btn.innerHTML = `<span class="material-icons" style="font-size: 16px;">volume_up</span>`;
        };
        currentUtterance.onerror = () => {
            btn.classList.remove('speaking');
            btn.innerHTML = `<span class="material-icons" style="font-size: 16px;">volume_up</span>`;
        };

        speechSynth.speak(currentUtterance);
    };

    function appendMessage(role, text) {
        const msgDiv = document.createElement('div');
        msgDiv.className = `chat-message ${role}`;
        
        const bubble = document.createElement('div');
        bubble.className = 'chat-bubble';

        // Parse basic markdown formats for beautiful UI formatting
        let formattedText = text
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            .replace(/### (.*?)\n/g, '<h4>$1</h4>')
            .replace(/## (.*?)\n/g, '<h3>$1</h3>')
            .replace(/\n\n/g, '</p><p>')
            .replace(/\n- (.*?)/g, '<li>$1</li>');
        
        if (formattedText.includes('<li>')) {
            // Group list items
            formattedText = formattedText.replace(/(<li>.*?<\/li>)/gs, '<ul>$1</ul>');
        }

        bubble.innerHTML = `<p>${formattedText}</p>`;
        bubble.dataset.ttsText = text; // Safe storage to avoid quote escaping issues

        // Add Speech Read Aloud helper to AI answers
        if (role === 'ai') {
            const btn = document.createElement('button');
            btn.className = 'tts-speak-btn';
            btn.title = 'Listen to response';
            btn.innerHTML = `<span class="material-icons" style="font-size: 16px; vertical-align: middle;">volume_up</span>`;
            btn.addEventListener('click', function() {
                window.readAloud(this, bubble.dataset.ttsText);
            });
            bubble.appendChild(btn);
        }

        msgDiv.appendChild(bubble);
        chatBody.appendChild(msgDiv);
        chatBody.scrollTop = chatBody.scrollHeight;
    }

    function appendTypingIndicator() {
        const id = 'typing-' + Date.now();
        const indicator = document.createElement('div');
        indicator.className = 'chat-message ai';
        indicator.id = id;
        indicator.innerHTML = `
            <div class="chat-bubble" style="padding: 10px;">
                <div class="typing-indicator">
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                </div>
            </div>
        `;
        chatBody.appendChild(indicator);
        chatBody.scrollTop = chatBody.scrollHeight;
        return id;
    }

    function removeTypingIndicator(id) {
        const indicator = document.getElementById(id);
        if (indicator) indicator.remove();
    }

    // Voice Dictation implementation
    if (voiceBtn) {
        if (!SpeechRecognition) {
            voiceBtn.style.display = 'none'; // hide if unsupported
        } else {
            voiceBtn.addEventListener('click', () => {
                if (voiceBtn.classList.contains('recording')) {
                    recognition.stop();
                } else {
                    voiceBtn.classList.add('recording');
                    showToast("Listening... Speak your question.");
                    recognition.start();
                }
            });

            recognition.onresult = (e) => {
                const transcript = e.results[0][0].transcript;
                chatInput.value = transcript;
                showToast("Speech recognized.");
            };

            recognition.onend = () => {
                voiceBtn.classList.remove('recording');
            };

            recognition.onerror = (e) => {
                console.error("Speech Recognition Error", e);
                voiceBtn.classList.remove('recording');
            };
        }
    }

    // Bind presets chips
    document.querySelectorAll('.ai-chip-btn').forEach(chip => {
        chip.addEventListener('click', () => {
            chatInput.value = chip.dataset.query;
            handleSendMessage();
        });
    });

    document.getElementById('btn-clear-chat')?.addEventListener('click', () => {
        chatBody.innerHTML = `
            <div class="chat-message ai">
                <div class="chat-bubble">
                    <p>Chat cleared. Ready for your questions! 🏟️</p>
                </div>
            </div>
        `;
    });

    // 7. API settings modal coordination
    const settingsModal = document.getElementById('settings-modal');
    const settingsKeyInput = document.getElementById('settings-api-key');
    const settingsStatus = document.getElementById('settings-api-status');
    const connectionStatusEl = document.getElementById('ai-connection-status');

    const updateAPIKeySettingsUI = () => {
        const hasKey = GeminiAPI.hasKey();
        if (hasKey) {
            if (settingsStatus) {
                settingsStatus.className = 'api-status-indicator active';
                settingsStatus.innerHTML = '<span class="material-icons">verified</span> Status: Live Gemini API Active';
            }
            if (connectionStatusEl) {
                connectionStatusEl.innerHTML = '<span class="live-dot" style="background:var(--accent-secondary)"></span> Direct Gemini API Active';
            }
            settingsKeyInput.value = '••••••••••••••••••••••••••••••••••••••••';
        } else {
            if (settingsStatus) {
                settingsStatus.className = 'api-status-indicator';
                settingsStatus.innerHTML = '<span class="material-icons">info</span> Status: Using Local Mock System';
            }
            if (connectionStatusEl) {
                connectionStatusEl.innerHTML = '<span class="live-dot" style="background:var(--amber)"></span> Mock Advisor Engine (Offline)';
            }
            settingsKeyInput.value = '';
        }
    };

    document.getElementById('btn-open-settings')?.addEventListener('click', () => {
        updateAPIKeySettingsUI();
        settingsModal.classList.add('open');
    });

    document.getElementById('btn-close-settings')?.addEventListener('click', () => {
        settingsModal.classList.remove('open');
    });

    document.getElementById('btn-save-settings')?.addEventListener('click', () => {
        const key = settingsKeyInput.value.trim();
        if (key && key !== '••••••••••••••••••••••••••••••••••••••••') {
            GeminiAPI.setApiKey(key);
            showToast("Gemini API Key configured successfully.");
        }
        settingsModal.classList.remove('open');
        updateAPIKeySettingsUI();
    });

    document.getElementById('btn-clear-key')?.addEventListener('click', () => {
        GeminiAPI.setApiKey('');
        showToast("Gemini API Key removed.");
        settingsModal.classList.remove('open');
        updateAPIKeySettingsUI();
    });

    // 8. Live Operations & Simulator Updates loop
    function updateDashboardStatistics() {
        if (!window.engine) return;

        // Ticking Clock
        const opsTime = document.getElementById('ops-time');
        if (opsTime) {
            opsTime.textContent = new Date().toLocaleTimeString();
        }

        // Simulating minor shifts in gate line numbers
        const gateAWait = window.engine.calculateWaitTime('gate', window.engine.getZoneDensity('Gates Area') - 10);
        const gateCWait = window.engine.calculateWaitTime('gate', window.engine.getZoneDensity('Gates Area') + 25);
        document.getElementById('gate-wait-value').textContent = `${gateAWait} min`;
        
        // Randomise throughput slightly
        const scans = 1180 + Math.round(Math.random() * 120);
        const scansEl = document.getElementById('kpi-throughput-val');
        if (scansEl) scansEl.textContent = scans.toLocaleString();

        // Render gate line items in MAP side bar and Wait Times Tab
        renderGateStatusList();
        renderConcessionsGrid();
        renderOpsDensityList();
        renderConcessionsChart();
    }

    function renderConcessionsChart() {
        const container = document.getElementById('ops-concessions-chart-container');
        if (!container || !window.engine) return;

        const context = window.engine.getLiveStadiumContext();
        const facilities = [
            { name: 'North Food Court', wait: context.facilityWaits.northFoodCourt, max: 15 },
            { name: 'South Bar', wait: context.facilityWaits.southBar, max: 15 },
            { name: 'East Grill & BBQ', wait: context.facilityWaits.eastGrill, max: 15 },
            { name: 'West Restroom Hub', wait: context.facilityWaits.westRestroom, max: 10 },
            { name: 'North Restroom Hub', wait: context.facilityWaits.northRestroom, max: 10 },
            { name: 'Main Merchandise', wait: context.facilityWaits.merchStore, max: 20 },
            { name: 'Gate A Checkpoint', wait: context.gateWaits.A, max: 20 },
            { name: 'Gate C Checkpoint', wait: context.gateWaits.C, max: 20 }
        ];

        let html = '';
        facilities.forEach(f => {
            const pct = Math.min(100, Math.max(10, (f.wait / f.max) * 100));
            let colorCls = 'green';
            if (f.wait > f.max * 0.75) colorCls = 'red';
            else if (f.wait > f.max * 0.5) colorCls = 'orange';
            else if (f.wait > f.max * 0.25) colorCls = 'amber';

            html += `
                <div class="chart-bar-row">
                    <span class="chart-bar-label">${f.name}</span>
                    <div class="chart-bar-track">
                        <div class="chart-bar-fill ${colorCls}" style="width: ${pct}%">
                            ${f.wait} min
                        </div>
                    </div>
                </div>
            `;
        });
        container.innerHTML = html;
    }

    function renderGateStatusList() {
        const gateList = document.getElementById('gate-list');
        if (!gateList || !window.engine) return;

        const context = window.engine.getLiveStadiumContext();
        gateList.innerHTML = '';

        Object.keys(context.gateWaits).forEach(g => {
            const wait = context.gateWaits[g];
            let cls = 'good';
            if (wait > 10) cls = 'bad';
            else if (wait > 5) cls = 'med';

            gateList.innerHTML += `
                <div class="gate-item">
                    <div class="gate-item-left">
                        <div class="gate-letter-badge">${g}</div>
                        <div>
                            <div style="font-weight:600; font-size:0.85rem;">Gate ${g} Plaza</div>
                            <div style="font-size:0.7rem; color:var(--text-secondary);">${g === 'B' || g==='D' || g==='F' || g==='H' ? '♿ Stairs Only' : '♿ Fully Accessible'}</div>
                        </div>
                    </div>
                    <div class="wait-time ${cls}">${wait} min wait</div>
                </div>
            `;
        });
    }

    function renderConcessionsGrid() {
        const grid = document.getElementById('queue-grid');
        if (!grid || !window.engine) return;

        const context = window.engine.getLiveStadiumContext();
        const activeFilter = document.querySelector('.filter-btn.active')?.dataset.filter || 'all';

        grid.innerHTML = '';

        const facilities = [
            { id: 'northFoodCourt', name: 'North Food Court', type: 'food', wait: context.facilityWaits.northFoodCourt, desc: 'Burgers, vegan pizzas, recyclable beverages', icon: 'restaurant', isEco: true },
            { id: 'southBar', name: 'South Bar', type: 'food', wait: context.facilityWaits.southBar, desc: 'Craft brews, loaded hot dogs, snacks', icon: 'local_bar', isEco: true },
            { id: 'eastGrill', name: 'East Grill & BBQ', type: 'food', wait: context.facilityWaits.eastGrill, desc: 'Steak sliders, fires, sustainable cutlery', icon: 'lunch_dining', isEco: true },
            { id: 'westRestroom', name: 'West Restroom Hub', type: 'restroom', wait: context.facilityWaits.westRestroom, desc: 'Wheelchair access, water-recycling flush', icon: 'wc', isEco: true },
            { id: 'northRestroom', name: 'North Restroom Hub', type: 'restroom', wait: context.facilityWaits.northRestroom, desc: 'Pulsing touchless faucets, sensory-friendly', icon: 'wc', isEco: true },
            { id: 'merchStore', name: 'Main Merchandise', type: 'merch', wait: context.facilityWaits.merchStore, desc: 'Jersey customising, paper-bag checkout', icon: 'shopping_bag', isEco: true },
            { id: 'gateA', name: 'Gate A Checkpoint', type: 'gate', wait: context.gateWaits.A, desc: 'North Plaza baggage scanners', icon: 'door_front', isEco: false },
            { id: 'gateC', name: 'Gate C Checkpoint', type: 'gate', wait: context.gateWaits.C, desc: 'East Plaza ticket turnstiles', icon: 'door_front', isEco: false }
        ];

        facilities.forEach(f => {
            if (activeFilter !== 'all' && f.type !== activeFilter) return;

            grid.innerHTML += `
                <div class="q-card">
                    <span class="material-icons">${f.icon}</span>
                    <div class="q-info">
                        <h4>${f.name}</h4>
                        <p>${f.desc}</p>
                        ${f.isEco ? `<span style="font-size: 0.7rem; color: var(--accent-secondary); background: rgba(16, 185, 129, 0.08); padding: 1px 6px; border-radius:3px; display:inline-block; margin-top:4px;">🌱 Zero Waste</span>` : ''}
                    </div>
                    <div class="q-time">${f.wait} min</div>
                </div>
            `;
        });
    }

    function renderOpsDensityList() {
        const list = document.getElementById('ops-density-zones');
        if (!list || !window.engine) return;

        list.innerHTML = '';
        window.engine.zones.forEach(z => {
            const density = window.engine.getZoneDensity(z);
            let cls = '';
            if (density > 85) cls = 'critical';
            else if (density > 65) cls = 'warning';

            list.innerHTML += `
                <div class="d-zone ${cls}">
                    <span>${z}</span>
                    <span class="d-pct">${density}% Occupied</span>
                </div>
            `;
        });
    }

    // Incident Feed management
    window.requestAIResolution = async (incId) => {
        if (!window.engine) return;
        
        activeIncidentIdForAI = incId;
        const box = document.getElementById('ai-resolution-box');
        const content = document.getElementById('ai-resolution-content');
        
        box.style.display = 'block';
        content.innerHTML = `
            <div style="text-align:center; padding:15px 0;">
                <span class="material-icons" style="animation: spin 1s linear infinite; color: var(--accent-indigo);">autorenew</span>
                <p style="margin-top: 8px; font-size: 0.78rem;">GenAI computing resolution protocols...</p>
            </div>
        `;
        
        // Scroll to checklist view
        box.scrollIntoView({ behavior: 'smooth' });

        const prompt = `Analyze incident ${incId}. Provide immediate resolution directives.`;
        const systemPrompt = getSystemOpsPrompt();

        try {
            const aiDirective = await GeminiAPI.ask(prompt, systemPrompt);
            
            // Format response steps
            let stepsHTML = '';
            const sections = aiDirective.split('\n');
            let idx = 1;

            sections.forEach(sec => {
                if (sec.trim().match(/^[0-9]\./) || sec.trim().startsWith('-')) {
                    const textClean = sec.replace(/^[0-9]\./, '').replace(/^-/, '').trim()
                        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
                    stepsHTML += `
                        <div class="ai-step-item">
                            <span class="ai-step-num">${idx++}</span>
                            <span>${textClean}</span>
                        </div>
                    `;
                } else if (sec.trim()) {
                    stepsHTML += `<p style="margin-bottom:8px; font-weight:600; color: #fff;">${sec.replace(/\*\*/g, '')}</p>`;
                }
            });

            if (!stepsHTML) {
                // Formatting fallback
                stepsHTML = `<p>${aiDirective.replace(/\n/g, '<br>')}</p>`;
            }

            content.innerHTML = stepsHTML;
        } catch (e) {
            content.innerHTML = `<p style="color:var(--red);">Resolution parsing error: ${e.message}</p>`;
        }
    };

    // Close AI incident resolution advisor
    document.getElementById('btn-close-ai-plan')?.addEventListener('click', () => {
        document.getElementById('ai-resolution-box').style.display = 'none';
        activeIncidentIdForAI = null;
    });

    // Execute plan and resolve incident
    document.getElementById('btn-execute-ai-plan')?.addEventListener('click', () => {
        if (!activeIncidentIdForAI || !window.engine) return;

        // Resolve in engine
        window.engine.resolveIncident(activeIncidentIdForAI);

        // Inject dynamic alert broadcast
        const listAlerts = document.getElementById('alerts-list');
        if (listAlerts) {
            const feed = document.createElement('div');
            feed.className = 'alert-item critical';
            feed.innerHTML = `
                <span class="material-icons">info</span>
                <div class="alert-content">
                    <h4>Operations Broadcast Advisory [INC-COORDINATED]</h4>
                    <p>Safety alert: Dynamic crowd routing is active in Stadium Sectors. Follow steward directional guidelines and avoid East plazas.</p>
                </div>
                <div class="alert-time">Just now</div>
            `;
            listAlerts.insertBefore(feed, listAlerts.firstChild);
        }

        showToast(`Mitigation broadcast sent. Incident ${activeIncidentIdForAI} set to Resolved.`);
        document.getElementById('ai-resolution-box').style.display = 'none';
        
        renderIncidentsFeed();
        activeIncidentIdForAI = null;
    });

    function renderIncidentsFeed() {
        const feed = document.getElementById('ops-incident-feed');
        if (!feed || !window.engine) return;

        feed.innerHTML = '';
        const context = window.engine.getLiveStadiumContext();

        if (context.activeIncidents.length === 0) {
            feed.innerHTML = '<div style="padding: 20px; color: var(--text-muted); text-align:center;">No active incidents reported.</div>';
            return;
        }

        context.activeIncidents.forEach(inc => {
            const severityLabel = inc.severity.toUpperCase();
            feed.innerHTML += `
                <div class="ops-incident ${inc.severity}">
                    <div class="ops-inc-header">
                        <span style="color: #fff; font-weight:700;">[${inc.id}] ${inc.type.toUpperCase()}</span>
                        <span class="ops-inc-time">${inc.severity.toUpperCase()}</span>
                    </div>
                    <div style="font-size:0.75rem; color:var(--text-secondary); margin-bottom: 6px; display:flex; align-items:center; gap:4px;">
                        <span class="material-icons" style="font-size:12px;">place</span> ${inc.location}
                    </div>
                    <p style="margin-bottom: 10px; color: var(--text-secondary); font-size: 0.8rem;">${inc.desc}</p>
                    
                    <div class="ops-incident-actions">
                        <button class="btn-primary btn-sm" onclick="window.requestAIResolution('${inc.id}')" style="background: var(--accent-indigo); color: #fff;">
                            <span class="material-icons" style="font-size: 14px; margin-right:4px;">psychology</span> AI Resolution
                        </button>
                    </div>
                </div>
            `;
        });
    }

    // Log new incident form submit
    document.getElementById('incident-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const type = document.getElementById('incident-type').value;
        const severity = document.getElementById('incident-severity').value;
        const loc = document.getElementById('incident-location').value;
        const desc = document.getElementById('incident-desc').value;

        if (window.engine) {
            const inc = window.engine.addIncident({ type, severity, location: loc, desc });
            showToast(`Logged incident ${inc.id}. Deployed responders.`);
            renderIncidentsFeed();
            
            // Automatically prompt AI Resolution Checklist
            window.requestAIResolution(inc.id);
        }

        document.getElementById('incident-modal').classList.remove('open');
        e.target.reset();
    });

    const btnNewInc = document.getElementById('btn-new-incident');
    const incModal = document.getElementById('incident-modal');
    if (btnNewInc && incModal) {
        btnNewInc.addEventListener('click', () => incModal.classList.add('open'));
    }
    document.getElementById('btn-cancel-incident')?.addEventListener('click', () => incModal.classList.remove('open'));

    // 9. Initialise Fan Alerts list with some mock records
    function loadInitialFanAlerts() {
        const listAlerts = document.getElementById('alerts-list');
        if (!listAlerts) return;

        listAlerts.innerHTML = `
            <div class="alert-item critical">
                <span class="material-icons">warning</span>
                <div class="alert-content">
                    <h4>⚠️ Gate C Scanner Hardware Fault</h4>
                    <p>A network card glitch is causing slow ticket scans at Gate C. Please enter through Gate A (North plaza) to bypass wait congestion.</p>
                </div>
                <div class="alert-time">8 min ago</div>
            </div>
            <div class="alert-item">
                <span class="material-icons">info</span>
                <div class="alert-content">
                    <h4>🚈 Light Rail Metro Status: Normal Service</h4>
                    <p>Trains are departing Vancouver Stadium-Chinatown station every 3 minutes. Zero traffic delays. Highly recommended carbon-free travel.</p>
                </div>
                <div class="alert-time">25 min ago</div>
            </div>
            <div class="alert-item">
                <span class="material-icons">eco</span>
                <div class="alert-content">
                    <h4>🌱 Sustainable Stadium Guidelines</h4>
                    <p>All concessions today provide compostable food packaging. Sort cups and wrappers into Green Compost bins. Help us maintain our zero-waste goal!</p>
                </div>
                <div class="alert-time">1 hr ago</div>
            </div>
        `;
    }

    // 10. Map Layers Toggle Coordination
    const mapCtrlDensity = document.getElementById('map-ctrl-density');
    const mapCtrlFacilities = document.getElementById('map-ctrl-facilities');
    const mapCtrlExits = document.getElementById('map-ctrl-exits');

    const densityOverlay = document.getElementById('svg-density-overlay');
    const facilityOverlay = document.getElementById('svg-facility-markers');
    const gatesOverlay = document.getElementById('svg-gate-markers');

    if (mapCtrlDensity) {
        mapCtrlDensity.addEventListener('click', () => {
            mapCtrlDensity.classList.toggle('active');
            if (mapCtrlDensity.classList.contains('active')) {
                densityOverlay.style.display = 'block';
            } else {
                densityOverlay.style.display = 'none';
            }
        });
    }

    if (mapCtrlFacilities) {
        mapCtrlFacilities.addEventListener('click', () => {
            mapCtrlFacilities.classList.toggle('active');
            if (mapCtrlFacilities.classList.contains('active')) {
                facilityOverlay.style.display = 'block';
            } else {
                facilityOverlay.style.display = 'none';
            }
        });
    }

    if (mapCtrlExits) {
        mapCtrlExits.addEventListener('click', () => {
            mapCtrlExits.classList.toggle('active');
            if (mapCtrlExits.classList.contains('active')) {
                gatesOverlay.style.display = 'block';
            } else {
                gatesOverlay.style.display = 'none';
            }
        });
    }

    // Map markers click interactions
    const tooltip = document.getElementById('map-tooltip');
    
    document.querySelectorAll('.gate-marker').forEach(marker => {
        marker.addEventListener('mouseenter', (e) => {
            if (!window.engine) return;
            const gate = marker.dataset.gate;
            const context = window.engine.getLiveStadiumContext();
            const wait = context.gateWaits[gate] || 3;
            
            tooltip.innerHTML = `
                <div style="font-weight:700; margin-bottom:4px; font-size:0.85rem; color:#fff;">Gate ${gate} plaza</div>
                <div style="font-size:0.75rem; color:var(--text-secondary);"><span class="material-icons" style="font-size:11px; vertical-align:middle;">schedule</span> Line: <strong>${wait} min wait</strong></div>
                <div style="font-size:0.65rem; color:var(--accent-secondary); margin-top:4px;">${gate === 'A' || gate === 'C' || gate === 'E' || gate === 'G' ? '♿ Accessible Ramp/Lift' : '♿ Stairs Only'}</div>
            `;
            
            const rect = e.target.getBoundingClientRect();
            const mapRect = document.getElementById('venue-map').getBoundingClientRect();
            tooltip.style.left = (rect.left - mapRect.left + 25) + 'px';
            tooltip.style.top = (rect.top - mapRect.top - 20) + 'px';
            tooltip.style.display = 'block';
        });
        marker.addEventListener('mouseleave', () => {
            tooltip.style.display = 'none';
        });
        marker.addEventListener('click', () => {
            // Set starting location inside navigate page
            const gate = marker.dataset.gate;
            document.getElementById('nav-from').value = `gate-${gate.toLowerCase()}`;
            // Switch tab
            const navTab = document.getElementById('tab-navigate');
            if (navTab) navTab.click();
            showToast(`Set start point to Gate ${gate}. Select destination.`);
        });
    });

    document.querySelectorAll('.facility').forEach(marker => {
        marker.addEventListener('mouseenter', (e) => {
            const name = marker.dataset.name;
            const context = window.engine ? window.engine.getLiveStadiumContext() : {};
            let wait = '2 min';
            
            if (name.includes('North Food')) wait = `${context.facilityWaits?.northFoodCourt || 6} min line`;
            if (name.includes('South Bar')) wait = `${context.facilityWaits?.southBar || 3} min line`;
            if (name.includes('East Grill')) wait = `${context.facilityWaits?.eastGrill || 8} min line`;
            if (name.includes('Restroom')) wait = `${name.includes('West') ? (context.facilityWaits?.westRestroom || 1) : (context.facilityWaits?.northRestroom || 5)} min wait`;
            if (name.includes('Merchandise')) wait = `${context.facilityWaits?.merchStore || 10} min wait`;

            tooltip.innerHTML = `
                <div style="font-weight:700; margin-bottom:4px; font-size:0.85rem; color:#fff;">${name}</div>
                <div style="font-size:0.75rem; color:var(--text-secondary);"><span class="material-icons" style="font-size:11px; vertical-align:middle;">schedule</span> Line: <strong>${wait}</strong></div>
                <div style="font-size:0.65rem; color:var(--accent-secondary); margin-top:4px;">🌱 Zero Waste Packaging</div>
            `;
            
            const rect = e.target.getBoundingClientRect();
            const mapRect = document.getElementById('venue-map').getBoundingClientRect();
            tooltip.style.left = (rect.left - mapRect.left + 20) + 'px';
            tooltip.style.top = (rect.top - mapRect.top - 20) + 'px';
            tooltip.style.display = 'block';
        });
        marker.addEventListener('mouseleave', () => {
            tooltip.style.display = 'none';
        });
    });

    // Binding filters for concessions waits
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderConcessionsGrid();
        });
    });

    // Emergency assistance warning toggle
    document.getElementById('btn-emergency')?.addEventListener('click', () => {
        const text = "A safety steward has been summoned to your GPS position (Section 205). Standard emergency support coordinates loaded.";
        showToast(text);
        
        // Log in Ops Feed
        if (window.engine) {
            window.engine.addIncident({
                type: 'medical',
                severity: 'critical',
                location: 'Section 205 Row K',
                desc: 'Fan triggered red emergency signal on device. GPS location synced.'
            });
            renderIncidentsFeed();
        }
    });

    // Evacuation Protocol button click handler
    document.getElementById('btn-evacuation')?.addEventListener('click', () => {
        const modal = document.getElementById('evac-modal');
        if (modal) {
            modal.style.display = 'flex';
        }
        showToast("⚠️ EVACUATION MODE DEPLOYED. Public emergency advisory broadcasted.");
        
        // Force routing path on map to navigate from seat to nearest safe exit
        if (window.engine) {
            const route = window.engine.getRoutingData('section-210', 'exit-nearest');
            const routingPath = document.getElementById('wayfinding-routing-path');
            if (routingPath && route.points) {
                let dStr = `M ${route.points[0][0]} ${route.points[0][1]}`;
                for (let i = 1; i < route.points.length; i++) {
                    dStr += ` L ${route.points[i][0]} ${route.points[i][1]}`;
                }
                routingPath.setAttribute('d', dStr);
                routingPath.style.display = 'block';
                routingPath.setAttribute('stroke', 'var(--red)');
                showToast("Emergency egress map routing generated.");
            }
            
            // Add evacuation alert to alert board
            const listAlerts = document.getElementById('alerts-list');
            if (listAlerts) {
                const feed = document.createElement('div');
                feed.className = 'alert-item critical';
                feed.innerHTML = `
                    <span class="material-icons">warning</span>
                    <div class="alert-content">
                        <h4>🚨 EVACUATION DIRECTIVE — STADIUM COMMAND</h4>
                        <p>Evacuation is active. Safely exit the stadium using North Gates A/B or South Gates E/F. Obey visual overlays.</p>
                    </div>
                    <div class="alert-time">Just now</div>
                `;
                listAlerts.insertBefore(feed, listAlerts.firstChild);
            }
        }
    });

    // 11. Toast notification utility
    window.showToast = function(msg) {
        const container = document.getElementById('toast-container');
        if(!container) return;
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.innerHTML = `<span class="material-icons">info</span> <span>${msg}</span>`;
        container.appendChild(toast);
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transition = 'opacity 0.5s';
            setTimeout(() => toast.remove(), 500);
        }, 4000);
    };

    // 12. Floating Assistant Controller Logic
    const floatingToggle = document.getElementById('btn-floating-assistant-toggle');
    const floatingCard = document.getElementById('floating-assistant-card');
    const floatingClose = document.getElementById('btn-floating-assistant-close');
    const floatingInput = document.getElementById('floating-chat-input');
    const floatingSend = document.getElementById('btn-floating-send');
    const floatingBody = document.getElementById('floating-chat-body');
    const floatingVoiceBtn = document.getElementById('btn-floating-voice-dictate');
    const floatingPulse = document.querySelector('.floating-pulse-badge');

    if (floatingToggle && floatingCard) {
        floatingToggle.addEventListener('click', () => {
            const isVisible = floatingCard.style.display === 'flex';
            if (isVisible) {
                floatingCard.style.display = 'none';
                floatingToggle.querySelector('.bubble-icon').style.display = 'block';
                floatingToggle.querySelector('.close-icon').style.display = 'none';
            } else {
                floatingCard.style.display = 'flex';
                floatingToggle.querySelector('.bubble-icon').style.display = 'none';
                floatingToggle.querySelector('.close-icon').style.display = 'block';
                if (floatingPulse) floatingPulse.style.display = 'none'; // clear unread dot
                
                // Scroll body to bottom on open
                setTimeout(() => {
                    floatingBody.scrollTop = floatingBody.scrollHeight;
                }, 50);
            }
        });
    }

    if (floatingClose) {
        floatingClose.addEventListener('click', () => {
            floatingCard.style.display = 'none';
            if (floatingToggle) {
                floatingToggle.querySelector('.bubble-icon').style.display = 'block';
                floatingToggle.querySelector('.close-icon').style.display = 'none';
            }
        });
    }

    const handleSendFloatingMessage = async () => {
        const text = floatingInput.value.trim();
        if (!text) return;

        appendFloatingMessage('user', text);
        floatingInput.value = '';

        // Typing Indicator
        const typingId = appendFloatingTypingIndicator();
        const systemPrompt = getSystemConciergePrompt();

        try {
            const aiReply = await GeminiAPI.ask(text, systemPrompt);
            removeFloatingTypingIndicator(typingId);
            appendFloatingMessage('ai', aiReply);
        } catch (e) {
            removeFloatingTypingIndicator(typingId);
            appendFloatingMessage('ai', `Sorry, I encountered an issue: ${e.message}`);
        }
    };

    if (floatingSend) floatingSend.addEventListener('click', handleSendFloatingMessage);
    if (floatingInput) {
        floatingInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') handleSendFloatingMessage();
        });
    }

    // Voice support for floating window
    if (floatingVoiceBtn) {
        if (!SpeechRecognition) {
            floatingVoiceBtn.style.display = 'none';
        } else {
            floatingVoiceBtn.addEventListener('click', () => {
                if (floatingVoiceBtn.classList.contains('recording')) {
                    recognition.stop();
                } else {
                    floatingVoiceBtn.classList.add('recording');
                    showToast("Listening... Speak your question.");
                    
                    // Route speech recognition results to floating input
                    recognition.onresult = (e) => {
                        const transcript = e.results[0][0].transcript;
                        floatingInput.value = transcript;
                        showToast("Speech recognized.");
                    };
                    
                    recognition.onend = () => {
                        floatingVoiceBtn.classList.remove('recording');
                    };
                    
                    recognition.start();
                }
            });
        }
    }

    // Bind floating quick chips
    document.querySelectorAll('.floating-chip-btn').forEach(chip => {
        chip.addEventListener('click', () => {
            floatingInput.value = chip.dataset.query;
            handleSendFloatingMessage();
        });
    });

    function appendFloatingMessage(role, text) {
        const msgDiv = document.createElement('div');
        msgDiv.className = `chat-message ${role}`;
        
        const bubble = document.createElement('div');
        bubble.className = 'chat-bubble';

        let formattedText = text
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            .replace(/### (.*?)\n/g, '<h4>$1</h4>')
            .replace(/\n\n/g, '</p><p>')
            .replace(/\n- (.*?)/g, '<li>$1</li>');

        bubble.innerHTML = `<p>${formattedText}</p>`;
        bubble.dataset.ttsText = text;

        if (role === 'ai') {
            const btn = document.createElement('button');
            btn.className = 'tts-speak-btn';
            btn.title = 'Listen to response';
            btn.innerHTML = `<span class="material-icons" style="font-size: 16px; vertical-align: middle;">volume_up</span>`;
            btn.addEventListener('click', function() {
                window.readAloud(this, bubble.dataset.ttsText);
            });
            bubble.appendChild(btn);
        }

        msgDiv.appendChild(bubble);
        floatingBody.appendChild(msgDiv);
        floatingBody.scrollTop = floatingBody.scrollHeight;
    }

    function appendFloatingTypingIndicator() {
        const id = 'float-typing-' + Date.now();
        const indicator = document.createElement('div');
        indicator.className = 'chat-message ai';
        indicator.id = id;
        indicator.innerHTML = `
            <div class="chat-bubble" style="padding: 10px;">
                <div class="typing-indicator">
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                </div>
            </div>
        `;
        floatingBody.appendChild(indicator);
        floatingBody.scrollTop = floatingBody.scrollHeight;
        return id;
    }

    function removeFloatingTypingIndicator(id) {
        const indicator = document.getElementById(id);
        if (indicator) indicator.remove();
    }

    // Initialize UI loop
    updateAPIKeySettingsUI();
    loadInitialFanAlerts();
    updateDashboardStatistics();
    renderIncidentsFeed();
    
    // Set simulator ticks
    setInterval(updateDashboardStatistics, 4000);
});
