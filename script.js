document.addEventListener('DOMContentLoaded', () => {
    
    // --- MENU MOBILE & SCROLL ---
    const menuToggle = document.querySelector('.menu-toggle');
    const navLinks = document.querySelector('.nav-links');
    if (menuToggle) menuToggle.addEventListener('click', () => navLinks.classList.toggle('nav-active'));

    window.addEventListener('scroll', () => {
        document.querySelector('header').classList.toggle('sticky', window.scrollY > 0);
    });

    // --- SCROLL REVEAL ---
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) entry.target.classList.add('active');
        });
    });
    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

    // --- VALIDAÇÕES DE RESERVA ---
    const dateInput = document.getElementById('dateInput');
    const timeInput = document.getElementById('timeInput');
    const peopleInput = document.getElementById('peopleInput');

    // 1. Bloquear Domingos
    if (dateInput) {
        dateInput.addEventListener('change', function() {
            const date = new Date(this.value + 'T00:00:00');
            if (date.getDay() === 0) {
                alert("Desculpe, não abrimos aos domingos.");
                this.value = '';
            }
        });
    }

    // 2. Bloquear Horário (11:00 - 14:30)
    if (timeInput) {
        timeInput.addEventListener('change', function() {
            const [hours, minutes] = this.value.split(':').map(Number);
            const totalMinutes = (hours * 60) + minutes;
            const openTime = 660; // 11:00
            const closeTime = 870; // 14:30

            if (totalMinutes < openTime || totalMinutes > closeTime) {
                alert("Por favor, escolha um horário entre 11:00 e 14:30.");
                this.value = '';
            }
        });
    }

    // 3. Bloquear Mais de 20 Pessoas
    if (peopleInput) {
        peopleInput.addEventListener('change', function() {
            if (parseInt(this.value) > 20) {
                alert("Para reservas acima de 20 pessoas, por favor entre em contato direto pelo WhatsApp.");
                this.value = 20;
            }
        });
    }

    // --- ENVIO DO FORMULÁRIO (FORMSPREE + AJAX) ---
    const reservationForm = document.getElementById('bookingForm');
    
    if (reservationForm) {
        reservationForm.addEventListener('submit', function(event) {
            event.preventDefault(); // Impede o recarregamento padrão
            
            // Validação Final antes de enviar
            const pValue = document.getElementById('peopleInput').value;
            if (parseInt(pValue) > 20) {
                alert("O limite máximo é 20 pessoas por reserva online.");
                return;
            }

            const btn = this.querySelector('button');
            const statusOriginal = btn.innerText;
            const formData = new FormData(this);

            btn.innerText = "Enviando...";
            btn.style.opacity = "0.7";

            // Envia para o Formspree sem sair da página
            fetch(this.action, {
                method: this.method,
                body: formData,
                headers: {
                    'Accept': 'application/json'
                }
            }).then(response => {
                if (response.ok) {
                    btn.innerText = "Reserva Solicitada!";
                    btn.style.backgroundColor = "#4CAF50";
                    btn.style.borderColor = "#4CAF50";
                    alert("Obrigado! Sua solicitação foi enviada. Verifique seu e-mail para a confirmação.");
                    this.reset();
                    
                    setTimeout(() => {
                        btn.innerText = statusOriginal;
                        btn.style.backgroundColor = ""; 
                        btn.style.borderColor = "";
                        btn.style.opacity = "1";
                    }, 4000);
                } else {
                    response.json().then(data => {
                        if (Object.hasOwn(data, 'errors')) {
                            alert(data["errors"].map(error => error["message"]).join(", "));
                        } else {
                            alert("Ops! Ocorreu um erro ao enviar. Tente novamente.");
                        }
                    });
                }
            }).catch(error => {
                alert("Ops! Ocorreu um erro ao enviar. Verifique sua conexão.");
            });
        });
    }
});
