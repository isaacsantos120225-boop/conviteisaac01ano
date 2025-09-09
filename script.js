import confetti from 'canvas-confetti';

document.addEventListener('DOMContentLoaded', () => {

    // --- DOM Elements ---
    const splashScreen = document.getElementById('splash-screen');
    const invitationContainer = document.getElementById('invitation-container');
    const themeMusic = document.getElementById('theme-music');
    const musicToggleButton = document.getElementById('music-toggle');
    const musicToggleImage = musicToggleButton.querySelector('img');

    const mapButton = document.getElementById('map-button');
    const confirmButton = document.getElementById('confirm-button');
    const declineButton = document.getElementById('decline-button');

    const modalBackdrop = document.getElementById('modal-backdrop');
    const confirmModal = document.getElementById('confirm-modal');
    const declineModal = document.getElementById('decline-modal');
    const successModal = document.getElementById('success-modal');
    const adminModal = document.getElementById('admin-modal');
    
    const adminTrigger = document.getElementById('admin-trigger');

    // Confirmation Modal specific elements
    const guestCountInput = document.getElementById('guest-count');
    const mainGuestNameInput = document.getElementById('main-guest-name');
    const guestDetailsContainer = document.getElementById('guest-details-container');

    // --- Sound Effects ---
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    let clickSoundBuffer, confirmSoundBuffer;

    const loadSound = (url) => {
        return fetch(url)
            .then(response => response.arrayBuffer())
            .then(data => audioContext.decodeAudioData(data));
    };

    const playSound = (buffer) => {
        if (!buffer) return;
        const source = audioContext.createBufferSource();
        source.buffer = buffer;
        source.connect(audioContext.destination);
        source.start(0);
    };

    // Preload sounds
    loadSound('click.mp3').then(buffer => clickSoundBuffer = buffer);
    loadSound('confirm.mp3').then(buffer => confirmSoundBuffer = buffer);

    // --- Constants ---
    const WHATSAPP_NUMBER = '552193152764';
    const ADMIN_PASSWORD = '220915';
    const GOOGLE_MAPS_URL = 'https://www.google.com/maps/search/?api=1&query=R.+Gonçalves+Gato,+29+-+Centro,+Belford+Roxo+-+RJ,+26130-230';
    const GUEST_DATA_KEY = 'lionKingIsaacGuests';

    // --- State ---
    let isMusicPlaying = false;

    // --- Initial Setup ---
    splashScreen.addEventListener('click', openInvitation);
    musicToggleButton.addEventListener('click', toggleMusic);
    mapButton.addEventListener('click', openMap);
    
    // Event listeners for modals
    confirmButton.addEventListener('click', () => {
        openModal(confirmModal);
        generateGuestFields(); // Initial generation
    });
    declineButton.addEventListener('click', () => openModal(declineModal));
    adminTrigger.addEventListener('click', promptAdminLogin);

    document.getElementById('submit-confirmation').addEventListener('click', handleConfirmation);
    document.getElementById('submit-decline').addEventListener('click', handleDecline);
    
    // Add event listeners to all close buttons
    document.querySelectorAll('.modal-close-button').forEach(btn => {
        btn.addEventListener('click', () => closeModal(btn.closest('.modal')));
    });
    modalBackdrop.addEventListener('click', (e) => {
        if(e.target === modalBackdrop) {
            closeAllModals();
        }
    });

    // --- Guest Confirmation Logic ---
    guestCountInput.addEventListener('input', generateGuestFields);

    function generateGuestFields() {
        const count = parseInt(guestCountInput.value, 10) || 0;
        guestDetailsContainer.innerHTML = '';
        if (count > 0) {
            let fieldsHTML = '';
            for (let i = 1; i <= count; i++) {
                fieldsHTML += `
                    <div class="guest-entry" data-guest-index="${i}">
                        <h4>Convidado ${i}</h4>
                        <input type="text" class="guest-name" placeholder="Nome do convidado" required>
                        <select class="guest-type">
                            <option value="adult" selected>Adulto</option>
                            <option value="child">Criança</option>
                        </select>
                        <input type="number" class="guest-age" placeholder="Idade da criança" min="0" style="display: none;">
                    </div>
                `;
            }
            guestDetailsContainer.innerHTML = fieldsHTML;

            // Add event listeners for new fields
            guestDetailsContainer.querySelectorAll('.guest-type').forEach(select => {
                select.addEventListener('change', (e) => {
                    const ageInput = e.target.closest('.guest-entry').querySelector('.guest-age');
                    ageInput.style.display = e.target.value === 'child' ? 'block' : 'none';
                });
            });
        }
    }

    // --- Core Functions ---
    function openInvitation() {
        playSound(clickSoundBuffer);
        splashScreen.style.opacity = '0';
        setTimeout(() => {
            splashScreen.classList.add('hidden');
            invitationContainer.classList.remove('hidden');
            playMusic();
        }, 500); // Match CSS transition duration
    }

    function playMusic() {
        if (themeMusic.paused) {
            themeMusic.play().catch(e => console.error("Autoplay was prevented:", e));
            musicToggleImage.src = 'sound_on.png';
            musicToggleImage.alt = 'Desligar som';
            isMusicPlaying = true;
        }
    }

    function stopMusic() {
        themeMusic.pause();
        musicToggleImage.src = 'sound_off.png';
        musicToggleImage.alt = 'Ligar som';
        isMusicPlaying = false;
    }

    function toggleMusic() {
        playSound(clickSoundBuffer);
        isMusicPlaying ? stopMusic() : playMusic();
    }
    
    function openMap() {
        playSound(clickSoundBuffer);
        window.open(GOOGLE_MAPS_URL, '_blank');
    }

    // --- Modal Management ---
    function openModal(modal) {
        playSound(clickSoundBuffer);
        modalBackdrop.classList.remove('hidden');
        modal.classList.remove('hidden');
    }

    function closeModal(modal) {
        playSound(clickSoundBuffer);
        modal.classList.add('hidden');
        // If no other modals are open, hide the backdrop
        if (modalBackdrop.querySelectorAll('.modal:not(.hidden)').length === 0) {
            modalBackdrop.classList.add('hidden');
        }
        if(modal.id === 'admin-modal') {
           if(isMusicPlaying) stopMusic();
        }
    }
    
    function closeAllModals() {
        document.querySelectorAll('.modal').forEach(m => m.classList.add('hidden'));
        modalBackdrop.classList.add('hidden');
        if(isMusicPlaying) stopMusic();
    }

    // --- RSVP Handling ---
    function handleConfirmation() {
        const mainGuestName = mainGuestNameInput.value.trim();
        if (!mainGuestName) {
            alert('Por favor, digite seu nome.');
            mainGuestNameInput.focus();
            return;
        }

        const guestEntries = guestDetailsContainer.querySelectorAll('.guest-entry');
        const guests = [];
        let allValid = true;

        guestEntries.forEach(entry => {
            const nameInput = entry.querySelector('.guest-name');
            const typeSelect = entry.querySelector('.guest-type');
            const ageInput = entry.querySelector('.guest-age');

            const name = nameInput.value.trim();
            const type = typeSelect.value;
            const age = type === 'child' ? ageInput.value : null;

            if (!name) {
                alert('Por favor, preencha o nome de todos os convidados.');
                nameInput.focus();
                allValid = false;
                return;
            }
            if (type === 'child' && (!age || parseInt(age, 10) < 0)) {
                alert('Por favor, preencha uma idade válida para todas as crianças.');
                ageInput.focus();
                allValid = false;
                return;
            }
            guests.push({ name, type, age });
        });

        if (!allValid) return;

        const guestData = getGuestData();
        const confirmationData = {
            primaryGuestName: mainGuestName,
            guests: guests,
            date: new Date().toISOString()
        };
        guestData.confirmed.push(confirmationData);
        saveGuestData(guestData);

        // Build WhatsApp message
        let message = `🎉 Confirmação de Presença!\n\n`;
        message += `*Confirmado por:* ${mainGuestName}\n`;
        message += `*Total de Pessoas:* ${guests.length}\n\n`;
        message += `*Lista de Convidados:*\n`;
        guests.forEach(g => {
            message += `- ${g.name} (${g.type === 'child' ? `Criança, ${g.age} anos` : 'Adulto'})\n`;
        });
        message += `\nPresença confirmada para o 1º aninho do Isaac!`;
        
        sendWhatsAppMessage(message);

        closeModal(confirmModal);
        showSuccessMessage("confirm");
        
        playSound(confirmSoundBuffer);
        triggerConfetti();
        
        mainGuestNameInput.value = '';
        guestCountInput.value = '1';
        generateGuestFields();
    }

    function handleDecline() {
        const nameInput = document.getElementById('guest-name-decline');
        const name = nameInput.value.trim();

        if (!name) {
            alert('Por favor, digite seu nome.');
            return;
        }

        const guestData = getGuestData();
        guestData.declined.push({ name, date: new Date().toISOString() });
        saveGuestData(guestData);

        const message = `😔 Ausência comunicada\n\n*Nome:* ${name}\n\nNão poderá comparecer ao 1º aninho do Isaac.`;
        sendWhatsAppMessage(message);

        closeModal(declineModal);
        showSuccessMessage("decline");
        
        nameInput.value = '';
    }
    
    function showSuccessMessage(type) {
        const content = document.getElementById('success-message-content');
        if (type === 'confirm') {
            content.innerHTML = `
                <h2>Presença Confirmada!</h2>
                <p>Que alegria receber a sua confirmação! 🥰
Estamos muito felizes em saber que você estará conosco nesse dia tão especial.
O Isaac (e todos nós) já estamos cheios de expectativa e carinho, contando os dias para celebrar ao lado de pessoas tão queridas.
Nos encontramos no dia 28 de Fevereiro de 2026 a partir das 19:00.
Sua presença tornará nossa festa ainda mais inesquecível!
Com muito carinho,
Isaac e família</p>
            `;
        } else {
            content.innerHTML = `
                <h2>Agradecemos o retorno!</h2>
                <p>Que pena que você não poderá vir. Sentiremos sua falta! ❤️<br><br>Agradecemos muito por nos avisar. Seu carinho é muito importante para nós.</p>
            `;
        }
        openModal(successModal);
    }

    function sendWhatsAppMessage(text) {
        const url = `https://api.whatsapp.com/send?phone=${WHATSAPP_NUMBER}&text=${encodeURIComponent(text)}`;
        window.open(url, '_blank');
    }

    function triggerConfetti() {
        confetti({
            particleCount: 150,
            spread: 90,
            origin: { y: 0.6 }
        });
    }

    // --- Data Persistence (localStorage) ---
    function getGuestData() {
        try {
            const data = localStorage.getItem(GUEST_DATA_KEY);
            return data ? JSON.parse(data) : { confirmed: [], declined: [] };
        } catch (error) {
            console.error("Could not parse guest data from localStorage", error);
            return { confirmed: [], declined: [] };
        }
    }

    function saveGuestData(data) {
        localStorage.setItem(GUEST_DATA_KEY, JSON.stringify(data));
        // If admin panel is open, refresh it
        if (!adminModal.classList.contains('hidden')) {
            populateAdminLists();
        }
    }

    // --- Admin Panel ---
    function promptAdminLogin() {
        playSound(clickSoundBuffer);
        const password = prompt('Digite a senha para acessar o painel:');
        if (password === ADMIN_PASSWORD) {
            openAdminPanel();
        } else if (password !== null) {
            alert('Senha incorreta!');
        }
    }
    
    function openAdminPanel() {
        playMusic();
        populateAdminLists();
        openModal(adminModal);
    }
    
    function populateAdminLists() {
        const guestData = getGuestData();
        const confirmedList = document.getElementById('confirmed-list');
        const declinedList = document.getElementById('declined-list');

        confirmedList.innerHTML = '';
        let totalPeople = 0;
        guestData.confirmed.forEach((entry, index) => {
            const li = document.createElement('li');
            
            let guestDetailsHTML = '<ul class="guest-details-list">';
            entry.guests.forEach(guest => {
                guestDetailsHTML += `<li>${guest.name} (${guest.type === 'child' ? `Criança, ${guest.age} anos` : 'Adulto'})</li>`;
            });
            guestDetailsHTML += '</ul>';

            li.innerHTML = `
                <div class="guest-main-info">
                    <span>${entry.primaryGuestName} (${entry.guests.length} pessoa${entry.guests.length > 1 ? 's' : ''})</span> 
                    <button class="delete-entry" data-type="confirmed" data-index="${index}">X</button>
                </div>
                ${guestDetailsHTML}
            `;
            confirmedList.appendChild(li);
            totalPeople += entry.guests.length;
        });
        document.getElementById('confirmed-total-guests').textContent = guestData.confirmed.length;
        document.getElementById('confirmed-total-people').textContent = totalPeople;

        declinedList.innerHTML = '';
        guestData.declined.forEach((guest, index) => {
            const li = document.createElement('li');
            li.innerHTML = `<span>${guest.name}</span> <button class="delete-entry" data-type="declined" data-index="${index}">X</button>`;
            declinedList.appendChild(li);
        });
        document.getElementById('declined-total').textContent = guestData.declined.length;
    }

    adminModal.addEventListener('click', (e) => {
        // Handle tab switching
        if (e.target.matches('.tab-button')) {
            playSound(clickSoundBuffer);
            document.querySelectorAll('.tab-button, .tab-content').forEach(el => el.classList.remove('active'));
            e.target.classList.add('active');
            document.getElementById(e.target.dataset.tab).classList.add('active');
        }

        // Handle delete entry
        if (e.target.matches('.delete-entry')) {
             if (confirm('Tem certeza que deseja excluir esta entrada?')) {
                const type = e.target.dataset.type;
                const index = parseInt(e.target.dataset.index, 10);
                deleteGuestEntry(type, index);
            }
        }
    });

    function deleteGuestEntry(type, index) {
        const guestData = getGuestData();
        if (guestData[type] && guestData[type][index]) {
            guestData[type].splice(index, 1);
            saveGuestData(guestData);
            populateAdminLists(); // Refresh the view
        }
    }
    
    document.getElementById('print-list-button').addEventListener('click', () => {
        const confirmedListContent = document.getElementById('confirmed-tab').innerHTML;
        const printWindow = window.open('', '', 'height=600,width=800');
        printWindow.document.write('<html><head><title>Lista de Convidados</title>');
        printWindow.document.write('<style>body{font-family:sans-serif;} li{padding: 5px;} ul{padding-left: 20px; margin-top: 0;} .guest-main-info{font-weight: bold; list-style-type: none;} .guest-details-list{ font-weight: normal; }</style>');
        printWindow.document.write('</head><body>');
        printWindow.document.write(confirmedListContent);
        printWindow.document.write('</body></html>');
        printWindow.document.close();
        printWindow.print();
    });

    document.getElementById('export-whatsapp-button').addEventListener('click', () => {
        const guestData = getGuestData();
        let totalPeople = guestData.confirmed.reduce((acc, entry) => acc + entry.guests.length, 0);
        
        let message = `*Lista de Presença - Aniversário Isaac* 🦁\n\n`;
        message += `*CONFIRMADOS:* (${guestData.confirmed.length} convites / ${totalPeople} pessoas)\n\n`;
        
        guestData.confirmed.forEach(entry => {
            message += `*Confirmado por: ${entry.primaryGuestName} (${entry.guests.length}p)*\n`;
            entry.guests.forEach(guest => {
                message += `- ${guest.name} (${guest.type === 'child' ? `Criança, ${guest.age}a` : 'Adulto'})\n`;
            });
            message += `\n`;
        });
        
        const url = `https://api.whatsapp.com/send?phone=5521993152764&text=${encodeURIComponent(message)}`;
        window.open(url, '_blank');
    });

});